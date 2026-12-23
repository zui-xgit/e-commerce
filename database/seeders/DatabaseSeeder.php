<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {   
        // remember to not run this in production
        $this->callSeederTestingData(); 


        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

       

        Permission::create(['name' => 'delete-order']);
        Permission::create(['name' => 'delete-category']);
        Permission::create(['name' => 'delete-product']);
        Permission::create(['name' => 'delete-customer']);
        Permission::create(['name' => 'manage-content']);
        Permission::create(['name' => 'manage-site-settings']);
        Permission::create(['name' => 'view-logs']);

        // update cache to know about the newly created permissions (required if using WithoutModelEvents in seeders)
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $adminRole = Role::create(['name' => 'admin']); 
        $adminRole->syncPermissions(Permission::all()); 

        $staffRole = Role::create(['name' => 'staff']); 
        $customerRole  = Role::create(['name' => 'customer']); 


        $admin = User::factory()->create([
            'name' => 'Admin User',
            'email_verified_at' => now(),   
            'email' => 'benardbenny90@gmail.com',
        ]); 
        $admin->assignRole($adminRole); 


        $staff = User::factory()->create([
            'name' => 'Staff User',
            'email_verified_at' => now(),   
            'email' => 'benardbenny60@gmail.com',
        ]); 
        $staff->assignRole($staffRole);


        $customer = User::factory()->create([
            'name' => 'Customer User',
            'email' => 'benardbenny10@gmail.com',
            'email_verified_at' => now(),
        ]);
        $customer->assignRole($customerRole);
    }


    
    private function clearStoredImages(): void
    {
        $disk = Storage::disk('public');

        foreach (['categories', 'products', 'site', 'banners'] as $directory) {
            $disk->deleteDirectory($directory);
        }
    }


    private function callSeederTestingData() 
    {
        $this->clearStoredImages(); 

        $this->call(SiteSettingsSeeder::class);
        $this->call(SampleCatalogSeeder::class);
        $this->call(BannerSeeder::class); 
    }
}
