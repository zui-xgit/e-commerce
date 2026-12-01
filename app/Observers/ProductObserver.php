<?php

namespace App\Observers;

use App\Enums\StockStatus;
use App\Models\Product;
use App\Models\User;
use App\Notifications\StockNotification;
use App\Support\SiteSettings;
use Illuminate\Support\Facades\Notification;

class ProductObserver
{
    /**
     * Handle the Product "created" event.
     */
    public function created(Product $product): void
    {
        $this->notifyOperatorLowStock($product);
    }

    /**
     * Handle the Product "updated" event.
     */
    public function updated(Product $product): void
    {
        // Only a stock change can move a product into the low-stock range.
        if (! $product->wasChanged('stock')) {
            return;
        }

        $threshold = SiteSettings::lowStockThreshold();
        $previousStatus = StockStatus::fromStock((int) $product->getOriginal('stock'), $threshold);

        // Do not alert again if it was already low before this save.
        if ($previousStatus === StockStatus::LowStock) {
            return;
        }

        $this->notifyOperatorLowStock($product);
    }

    /**
     * Send one database notification to every admin, if the product is low.
     */
    private function notifyOperatorLowStock(Product $product): void
    {
        // Compute this directly: the stock_status accessor can be cached on a
        // model instance that was used before the save.
        $status = StockStatus::fromStock((int) $product->stock, SiteSettings::lowStockThreshold());

        if ($status !== StockStatus::LowStock) {
            return;
        }   

        $admins = User::role(['admin', 'staff'])->get();

        if ($admins->isEmpty()) {
            return;
        }

        Notification::send($admins, new StockNotification($product));
    }

    /**
     * Handle the Product "deleted" event.
     */
    public function deleted(Product $product): void
    {
        //
    }

    /**
     * Handle the Product "restored" event.
     */
    public function restored(Product $product): void
    {
        //
    }

    /**
     * Handle the Product "force deleted" event.
     */
    public function forceDeleted(Product $product): void
    {
        //
    }
}
