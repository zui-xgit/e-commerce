<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use App\Notifications\LowStockNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class NotificationControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_notifications_page_sorts_unread_alerts_first(): void
    {
        $admin = $this->admin();
        $read = $this->notification($admin, 'Read tote', now()->subHour());
        $unread = $this->notification($admin, 'New tote');

        $this->actingAs($admin)
            ->get(route('operator.notifications'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/settings/notifications')
                ->where('counts.unread', 1)
                ->where('counts.total', 2)
                ->where('unreadNotificationsCount', 1)
                ->where('notifications.0.id', $unread->id)
                ->where('notifications.0.productTitle', 'New tote')
                ->where('notifications.1.id', $read->id));
    }

    public function test_admin_can_mark_one_notification_read(): void
    {
        $admin = $this->admin();
        $unread = $this->notification($admin, 'New tote');
        $other = $this->notification($admin, 'Another tote');

        $this->actingAs($admin)
            ->post(route('operator.notifications.read', $unread->id))
            ->assertRedirect();

        $this->assertNotNull($unread->fresh()->read_at);
        $this->assertNull($other->fresh()->read_at);
    }

    public function test_admin_can_mark_all_notifications_read(): void
    {
        $admin = $this->admin();
        $first = $this->notification($admin, 'New tote');
        $second = $this->notification($admin, 'Another tote');

        $this->actingAs($admin)
            ->post(route('operator.notifications.read-all'))
            ->assertRedirect();

        $this->assertNotNull($first->fresh()->read_at);
        $this->assertNotNull($second->fresh()->read_at);
    }

    private function admin(): User
    {
        $role = Role::create(['name' => 'admin']);
        $admin = User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
        ]);
        $admin->assignRole($role);

        return $admin;
    }

    private function notification(User $admin, string $productTitle, $readAt = null): object
    {
        return $admin->notifications()->create([
            'id' => (string) Str::uuid(),
            'type' => LowStockNotification::class,
            'data' => [
                'title' => 'Low Stock',
                'message' => "{$productTitle} has 3 left.",
                'href' => '/admin/products/show/test',
                'product_uuid' => (string) Str::uuid(),
                'product_title' => $productTitle,
                'stock' => 3,
                'stock_status' => 'low_stock',
            ],
            'read_at' => $readAt,
        ]);
    }
}
