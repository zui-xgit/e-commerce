<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Spatie\Activitylog\Models\Activity;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\CauserResolver;
use Spatie\Activitylog\Support\LogOptions;

/**
 * Shared model-event activity logging policy for Eloquent models.
 */
trait LogsModelEvents
{
    use LogsActivity;

    /** @var array<int, string> */
    protected const EXCLUDED_ATTRIBUTES = [
        'password',
        'remember_token',
        'two_factor_secret',
        'two_factor_recovery_codes',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->logExcept(self::EXCLUDED_ATTRIBUTES)
            ->useLogName(Str::snake(class_basename($this)));
    }

    /**
     * Build "{Causer} {event} {Model} #{id}", skipping missing parts.
     */
    public function getDescriptionForEvent(string $eventName): string
    {
        $causer = app(CauserResolver::class)->resolve();
        $causerName = $causer !== null ? self::causerLabel($causer) : null;

        return implode(' ', array_filter([
            $causerName,
            trim($eventName),
            self::modelLabel($this),
        ], fn (mixed $part): bool => is_string($part) && $part !== ''));
    }

    /**
     * Attach request context to every logged model event.
     */
    public function beforeActivityLogged(Activity $activity, string $event): void
    {
        $request = request();

        $metadata = [
            'ip' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'url' => $request->fullUrl(),
            'method' => $request->method(),
            'route' => $request->route()?->getName(),
        ];

        $existing = $activity->properties instanceof Collection
            ? $activity->properties->all()
            : (array) ($activity->properties ?? []);

        $activity->properties = collect(array_merge($metadata, $existing));
    }

    private static function causerLabel(Model $causer): string
    {
        $name = $causer->getAttribute('name');

        return is_string($name) && trim($name) !== '' ? trim($name) : self::modelLabel($causer);
    }

    private static function modelLabel(Model $model): string
    {
        $label = class_basename($model);
        $key = $model->getKey();

        return $key !== null ? "{$label} #{$key}" : $label;
    }
}
