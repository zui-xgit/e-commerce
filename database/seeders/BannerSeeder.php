<?php

namespace Database\Seeders;

use App\Models\Banner;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Image;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class BannerSeeder extends Seeder
{
    private const WEBP_QUALITY = 80;

    private const MAX_WIDTH = 1920;

    private const DECODE_MEMORY_LIMIT = '512M';

    /**
     * Seed the bundled storefront banners into the public disk and banners table.
     */
    public function run(): void
    {
        $seeded = 0;

        foreach ($this->bannerFiles() as $index => $path) {
            $fileName = pathinfo($path, PATHINFO_FILENAME);
            $title = Str::title(str_replace('-', ' ', $fileName));

            // Re-runs should not replace an image an admin has already chosen.
            $banner = Banner::query()->firstOrNew(['title' => $title]);

            if ($banner->exists && filled($banner->image_path)) {
                continue;
            }

            $stored = $this->storeFile($path, 'banners');

            if ($stored === null) {
                continue;
            }

            if (! $banner->exists) {
                $banner->uuid = (string) Str::uuid();
            }

            $banner->fill([
                'title' => $title,
                'image_path' => $stored,
                'sort_order' => $this->sortOrder($fileName, $index + 1),
                'is_active' => true,
            ])->save();

            $seeded++;
        }

        $this->command?->getOutput()->writeln(sprintf('  Banners: %d seeded.', $seeded));
    }

    /**
     * @return array<int, string>j
     */
    private function bannerFiles(): array
    {
        $directory = database_path('seeders/data/banners');

        if (! is_dir($directory)) {
            return [];
        }

        $files = array_values(array_filter(
            glob($directory.'/banner-*') ?: [],
            fn (string $path): bool => in_array(
                strtolower((string) pathinfo($path, PATHINFO_EXTENSION)),
                ['jpg', 'jpeg', 'png', 'webp'],
                true,
            ),
        ));

        usort($files, fn (string $left, string $right): int => strnatcmp($left, $right));

        return $files;
    }

    private function sortOrder(string $fileName, int $fallback): int
    {
        return preg_match('/(\d+)$/', $fileName, $matches) === 1
            ? max(1, (int) $matches[1])
            : $fallback;
    }

    /**
     * Compress and convert a bundled image to WebP, then store it on the
     * public disk using the same layout as BannerController::storeFile()
     * (hashed names under banners/).
     */
    private function storeFile(string $path, string $directory): ?string
    {
        if (! is_file($path)) {
            return null;
        }

        // The bundled photos are very large camera originals; GD needs extra
        // headroom to decode them before they can be scaled down.
        $memoryLimit = ini_get('memory_limit');
        ini_set('memory_limit', self::DECODE_MEMORY_LIMIT);

        try {
            $image = Image::fromPath($path)
                ->scale(width: self::MAX_WIDTH)
                ->toWebp()
                ->quality(self::WEBP_QUALITY);

            $bytes = $image->toBytes();
        } finally {
            if (is_string($memoryLimit) && $memoryLimit !== '') {
                ini_set('memory_limit', $memoryLimit);
            }
        }

        $stored = $directory.'/'.Str::random(40).'.webp';

        return Storage::disk('public')->put($stored, $bytes) ? $stored : null;
    }
}
