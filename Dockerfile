# syntax=docker/dockerfile:1

################################################################################
# Base PHP image with the extensions this Laravel app needs
################################################################################
FROM php:8.4-fpm-alpine AS base

COPY --from=mlocati/php-extension-installer:2 /usr/bin/install-php-extensions /usr/local/bin/

RUN install-php-extensions \
        bcmath \
        exif \
        gd \
        intl \
        mbstring \
        opcache \
        pcntl \
        pdo_sqlite \
        zip

WORKDIR /var/www/html

# Production PHP settings
RUN cat <<'EOF' > /usr/local/etc/php/conf.d/zz-laravel.ini
expose_php = Off
memory_limit = 256M
upload_max_filesize = 20M
post_max_size = 24M
max_execution_time = 60
opcache.enable = 1
opcache.enable_cli = 0
opcache.validate_timestamps = 0
opcache.memory_consumption = 128
opcache.interned_strings_buffer = 16
opcache.max_accelerated_files = 20000
EOF

################################################################################
# Install PHP dependencies (production only)
################################################################################
FROM base AS vendor

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY composer.json composer.lock ./

RUN composer install \
        --no-dev \
        --no-interaction \
        --no-progress \
        --prefer-dist \
        --no-scripts \
        --no-autoloader

COPY . .

# package:discover boots the app, which expects a database config to exist
ENV DB_CONNECTION=sqlite \
    DB_DATABASE=:memory:

# Drop any host caches copied from the build context (they can reference
# dev-only providers like laravel/pail, which isn't installed with --no-dev)
# and rebuild package metadata against the production vendor directory.
RUN rm -f bootstrap/cache/*.php \
    && composer dump-autoload --no-dev --optimize --no-scripts \
    && php artisan package:discover --ansi

################################################################################
# Build frontend assets (Vite)
################################################################################
FROM node:22-alpine AS assets

# The Wayfinder Vite plugin shells out to `php artisan wayfinder:generate`
RUN apk add --no-cache \
        php84-cli \
        php84-ctype \
        php84-curl \
        php84-dom \
        php84-fileinfo \
        php84-iconv \
        php84-mbstring \
        php84-openssl \
        php84-pdo \
        php84-pdo_sqlite \
        php84-phar \
        php84-session \
        php84-simplexml \
        php84-tokenizer \
        php84-xml \
        php84-xmlwriter \
    && ln -s /usr/bin/php84 /usr/local/bin/php

# Verify php is on PATH before we need it for artisan
RUN php -v

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

# Wayfinder's artisan command needs the Composer dependencies
COPY --from=vendor /var/www/html/vendor ./vendor

# Artisan boots the app, which requires a database connection and writable framework dirs
ENV DB_CONNECTION=sqlite \
    DB_DATABASE=:memory:

RUN mkdir -p \
        storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        bootstrap/cache

# Drop any stale Laravel caches copied from the host (e.g. packages.php /
# services.php referencing dev-only providers like laravel/pail) and rebuild
# them from the production-only vendor directory. Without this,
# `php artisan wayfinder:generate` fails with
# "Class Laravel\Pail\PailServiceProvider not found".
RUN rm -f bootstrap/cache/*.php \
    && php artisan package:discover --ansi \
    && npm run build

################################################################################
# Final image: nginx + PHP-FPM served by supervisor
################################################################################
FROM base AS final

RUN apk add --no-cache nginx supervisor

# Application code + production vendor directory
COPY --from=vendor /var/www/html /var/www/html

# Compiled frontend assets
COPY --from=assets /app/public/build /var/www/html/public/build

# SQLite database file + writable directory for journal files
RUN mkdir -p database \
    && touch database/database.sqlite \
    && chown -R www-data:www-data database

# Nginx site configuration
RUN rm -f /etc/nginx/http.d/default.conf && cat <<'EOF' > /etc/nginx/http.d/default.conf
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;

    root /var/www/html/public;
    index index.php;

    charset utf-8;
    client_max_body_size 20m;
    error_log /dev/stderr warn;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    location ~ ^/index\.php(/|$) {
        fastcgi_pass 127.0.0.1:9000;
        fastcgi_buffer_size 32k;
        fastcgi_buffers 16 32k;
        fastcgi_busy_buffers_size 64k;
        fastcgi_split_path_info ^(.+\.php)(/.*)$;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME /var/www/html/public/index.php;
        fastcgi_param DOCUMENT_ROOT /var/www/html/public;
        fastcgi_hide_header X-Powered-By;
    }

    location ~ \.php$ {
        return 404;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
EOF

# Supervisor configuration (manages nginx + php-fpm)
RUN mkdir -p /etc/supervisor/conf.d && cat <<'EOF' > /etc/supervisor/conf.d/supervisord.conf
[supervisord]
nodaemon=true
user=root
logfile=/dev/null
logfile_maxbytes=0

[program:php-fpm]
command=/usr/local/sbin/php-fpm -F
autostart=true
autorestart=true
priority=5
stdout_logfile=/dev/stdout
stdout_logfile_maxbytes=0
stderr_logfile=/dev/stderr
stderr_logfile_maxbytes=0

[program:nginx]
command=/usr/sbin/nginx -g "daemon off;"
autostart=true
autorestart=true
priority=10
stdout_logfile=/dev/stdout
stdout_logfile_maxbytes=0
stderr_logfile=/dev/stderr
stderr_logfile_maxbytes=0
EOF

# Entrypoint script: prepare runtime dirs, migrate (app only) and cache Laravel config
RUN cat <<'EOF' > /usr/local/bin/entrypoint.sh
#!/bin/sh
set -e

cd /var/www/html

# ---- Runs in every container (app and queue) ----
mkdir -p \
    database \
    storage/logs \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    bootstrap/cache

touch database/database.sqlite
chown -R www-data:www-data database storage bootstrap/cache

php artisan package:discover --ansi

# ---- Runs only where APP_BOOTSTRAP=true (the app container) ----
# compose.yaml sets it to "false" for the queue worker. It defaults to true,
# so a single container (for example on Render) still migrates.
if [ "${APP_BOOTSTRAP:-true}" = "true" ]; then
    php artisan storage:link --force 2>/dev/null || true
    php artisan migrate --seed --force
fi

# ---- Runs in every container ----
php artisan config:cache
php artisan view:cache
# Note: route:cache is skipped because routes/oauth.php registers a Closure route.

chown -R www-data:www-data database storage bootstrap/cache

exec "$@"
EOF

RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 80

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]