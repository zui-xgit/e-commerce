<?php

namespace Tests\Feature\Admin;

use App\Models\Banner;
use App\Models\User;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class BannerDestroyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');

        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => 'password',
            'email_verified_at' => now(),
        ]);
        $role = Role::create(['name' => 'admin']);
        $role->givePermissionTo(Permission::create(['name' => 'manage-content']));
        $admin->assignRole($role);

        $this->actingAs($admin);
    }

    private function disk(): FilesystemAdapter
    {
        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk('public');

        return $disk;
    }

    public function test_deleting_a_banner_removes_it_and_its_stored_image(): void
    {
        $banner = Banner::create([
            'title' => 'Summer sale hero',
            'image_path' => 'banners/summer.webp',
            'sort_order' => 0,
            'is_active' => true,
        ]);

        $this->disk()->put($banner->image_path, 'image');

        $response = $this->delete(route('operator.banners.destroy', $banner->uuid));

        $response->assertRedirect(route('operator.banners.index'));
        $response->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('banners', ['uuid' => $banner->uuid]);
        $this->disk()->assertMissing($banner->image_path);
    }

    public function test_deleting_a_banner_leaves_other_banner_images_alone(): void
    {
        $deleted = Banner::create([
            'title' => 'Deleted banner',
            'image_path' => 'banners/deleted.webp',
            'sort_order' => 0,
            'is_active' => true,
        ]);
        $kept = Banner::create([
            'title' => 'Kept banner',
            'image_path' => 'banners/kept.webp',
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $this->disk()->put($deleted->image_path, 'deleted');
        $this->disk()->put($kept->image_path, 'kept');

        $this->delete(route('operator.banners.destroy', $deleted->uuid));

        $this->assertDatabaseMissing('banners', ['uuid' => $deleted->uuid]);
        $this->assertDatabaseHas('banners', ['uuid' => $kept->uuid]);
        $this->disk()->assertMissing($deleted->image_path);
        $this->disk()->assertExists($kept->image_path);
    }
}
