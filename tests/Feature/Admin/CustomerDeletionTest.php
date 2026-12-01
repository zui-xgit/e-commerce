<?php

namespace Tests\Feature\Admin;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CustomerDeletionTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_deletes_only_the_customer_and_keeps_the_order(): void
    {
        $admin = $this->userWithRole('admin');
        $customer = $this->userWithRole('customer');

        $customer->deliveryInformation()->create([
            'uuid' => (string) Str::uuid(),
            'country' => 'TZ',
            'name' => $customer->name,
            'address' => 'Sample Street',
            'city' => 'Dar es Salaam',
            'phone' => '0712345678',
            'email' => $customer->email,
        ]);

        $order = Order::create([
            'uuid' => (string) Str::uuid(),
            'user_id' => $customer->id,
            'order_number' => 'ORD-CUSTOMER-DELETE',
            'status' => 'processed',
            'total' => 15000,
        ]);

        $this->actingAs($admin)
            ->delete(route('operator.customers.destroy', $customer->uuid))
            ->assertRedirect(route('operator.customers.index'));

        $this->assertDatabaseMissing('users', ['id' => $customer->id]);
        $this->assertDatabaseMissing('model_has_roles', [
            'model_type' => User::class,
            'model_id' => $customer->id,
        ]);
        $this->assertDatabaseMissing('user_delivery_information', [
            'user_id' => $customer->id,
        ]);
        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'user_id' => null,
        ]);
    }

    public function test_only_customers_can_be_deleted(): void
    {
        $admin = $this->userWithRole('admin');
        $staff = $this->userWithRole('staff');
        $customer = $this->userWithRole('customer');

        $this->actingAs($admin)
            ->delete(route('operator.customers.destroy', $staff->uuid))
            ->assertNotFound();

        $this->actingAs($admin)
            ->delete(route('operator.customers.destroy', $admin->uuid))
            ->assertNotFound();

        $this->actingAs($customer)
            ->delete(route('operator.customers.destroy', $customer->uuid))
            ->assertForbidden();

        $this->assertDatabaseHas('users', ['id' => $admin->id]);
        $this->assertDatabaseHas('users', ['id' => $staff->id]);
        $this->assertDatabaseHas('users', ['id' => $customer->id]);
    }

    public function test_customer_index_lists_only_customer_role_users(): void
    {
        $admin = $this->userWithRole('admin');
        $customer = $this->userWithRole('customer');

        $response = $this->actingAs($admin)
            ->get(route('operator.customers.index', ['search' => $customer->name]));

        $response->assertInertia(fn ($page) => $page
            ->component('admin/people/customers/index')
            ->where('customers.data.0.uuid', $customer->uuid)
            ->where('customers.total', 1));
    }

    private function userWithRole(string $role): User
    {
        $user = User::factory()->create([
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
        ]);
        $user->assignRole(Role::findOrCreate($role, 'web'));

        return $user;
    }
}
