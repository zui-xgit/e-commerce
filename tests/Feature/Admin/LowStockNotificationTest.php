<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Models\User;
use App\Notifications\LowStockNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class LowStockNotificationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        SiteSetting::set('low_stock_threshold', '5', 'string', 'inventory');

        Notification::fake();
    }

    public function test_creating_a_low_stock_product_notifies_admins(): void
    {
        $admin = $this->admin();
        $product = $this->product(3);

        Notification::assertSentTo(
            $admin,
            LowStockNotification::class,
            fn (LowStockNotification $notification): bool => $notification->product->is($product),
        );
        Notification::assertCount(1);
    }

    public function test_crossing_into_low_stock_notifies_admins_once(): void
    {
        $admin = $this->admin();
        $product = $this->product(5);

        Notification::assertNothingSent();

        $product->update(['stock' => 4]);

        Notification::assertSentTo($admin, LowStockNotification::class);
        Notification::assertCount(1);
    }

    public function test_payload_links_to_the_product_and_carries_page_fields(): void
    {
        $admin = $this->admin();
        $product = $this->product(3);

        $data = (new LowStockNotification($product))->toArray($admin);

        $this->assertSame('Low Stock', $data['title']);
        $this->assertSame('Canvas tote', $data['product_title']);
        $this->assertSame($product->uuid, $data['product_uuid']);
        $this->assertSame(3, $data['stock']);
        $this->assertSame('low_stock', $data['stock_status']);
        $this->assertSame(
            parse_url(route('operator.products.show', $product->uuid), PHP_URL_PATH),
            $data['href'],
        );
    }

    public function test_updates_that_do_not_cross_into_low_stock_do_not_notify(): void
    {
        $this->admin();
        $product = $this->product(3);

        Notification::assertCount(1);

        $product->update(['title' => 'Renamed canvas tote']);
        $product->update(['stock' => 2]);

        Notification::assertCount(1);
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

    private function product(int $stock): Product
    {
        $category = Category::create(['name' => 'Bags']);

        return Product::create([
            'category_id' => $category->id,
            'title' => 'Canvas tote',
            'price' => 15000,
            'sku' => 'LOW-STOCK-TOTE',
            'minimum_order_quantity' => 1,
            'stock' => $stock,
        ]);
    }
}
