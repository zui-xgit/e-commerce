<?php

use App\Http\Controllers\Admin\BannerController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\LogController;
use App\Http\Controllers\Admin\NotificationController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\OverviewController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\SiteSettingsController;
use App\Http\Controllers\Admin\StaffController;
use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::get('/admin', [AdminController::class, 'show'])->name('admin.show');
});

Route::middleware(['auth', 'role:admin'])->group(function () {
    // OVERVIEW
    Route::get('/overview', [OverviewController::class, 'overview'])->name('admin.overview');

    // STORE
    Route::get('admin/orders/index', [OrderController::class, 'index'])->name('admin.orders.index');
    Route::get('admin/orders/show/{order:uuid}', [OrderController::class, 'show'])->name('admin.orders.show');
    Route::post('admin/orders/{order:uuid}/confirm', [OrderController::class, 'confirm'])->name('admin.orders.confirm');
    Route::post('admin/orders/{order:uuid}/cancel', [OrderController::class, 'cancel'])->name('admin.orders.cancel');
    Route::delete('admin/orders/{order:uuid}', [OrderController::class, 'destroy'])->name('admin.orders.destroy');
    Route::post('admin/orders/bulk-delete', [OrderController::class, 'bulkDestroy'])->name('admin.orders.bulk-destroy');

    Route::get('admin/products/index', [ProductController::class, 'index'])->name('admin.products.index');
    Route::get('admin/products/show/{product:uuid}', [ProductController::class, 'show'])->name('admin.products.show');
    Route::post('admin/products', [ProductController::class, 'store'])->name('admin.products.store');
    Route::put('admin/products/{product:uuid}', [ProductController::class, 'update'])->name('admin.products.update');
    Route::delete('admin/products/{product:uuid}', [ProductController::class, 'destroy'])->name('admin.products.destroy');

    Route::get('admin/categories/index', [CategoryController::class, 'index'])->name('admin.categories.index');
    Route::get('admin/categories/show/{category:uuid}', [CategoryController::class, 'show'])->name('admin.categories.show');
    Route::post('admin/categories', [CategoryController::class, 'store'])->name('admin.categories.store');
    Route::put('admin/categories/{category:uuid}', [CategoryController::class, 'update'])->name('admin.categories.update');
    Route::delete('admin/categories/{category:uuid}', [CategoryController::class, 'destroy'])->name('admin.categories.destroy');

    // PEOPLE
    Route::get('admin/people/customers/index', [CustomerController::class, 'index'])->name('admin.customers.index');
    Route::get('admin/people/customers/show/{user:uuid}', [CustomerController::class, 'show'])->name('admin.customers.show');
    Route::delete('admin/people/customers/{user:uuid}', [CustomerController::class, 'destroy'])->name('admin.customers.destroy');

    
    Route::get('admin/people/staff/index', [StaffController::class, 'index'])->name('admin.staff.index');
    Route::get('admin/people/staff/show/{user:uuid}', [StaffController::class, 'show'])->name('admin.staff.show');
    Route::post('admin/people/staff', [StaffController::class, 'store'])->name('admin.staff.store');
    Route::put('admin/people/staff/{user:uuid}', [StaffController::class, 'update'])->name('admin.staff.update');
    Route::delete('admin/people/staff/{user:uuid}', [StaffController::class, 'destroy'])->name('admin.staff.destroy');

    // CONTENT
    Route::get('admin/content/banners/index', [BannerController::class, 'index'])->name('admin.banners.index');
    Route::get('admin/content/banners/show/{banner:uuid}', [BannerController::class, 'show'])->name('admin.banners.show');
    Route::post('admin/content/banners', [BannerController::class, 'store'])->name('admin.banners.store');
    Route::put('admin/content/banners/{banner:uuid}', [BannerController::class, 'update'])->name('admin.banners.update');
    Route::delete('admin/content/banners/{banner:uuid}', [BannerController::class, 'destroy'])->name('admin.banners.destroy');

    // SETTINGS
    Route::get('/admin/site-settings', [SiteSettingsController::class, 'edit'])
        ->name('admin.site-settings.edit');
    Route::put('/admin/site-settings', [SiteSettingsController::class, 'update'])
        ->name('admin.site-settings.update');

    Route::get('/admin/notifications', [NotificationController::class, 'notifications'])
        ->name('admin.notifications');
    Route::post('/admin/notifications/read-all', [NotificationController::class, 'markAllRead'])
        ->name('admin.notifications.read-all');
    Route::post('/admin/notifications/{notification}/read', [NotificationController::class, 'markRead'])
        ->name('admin.notifications.read');
    Route::delete('/admin/notifications', [NotificationController::class, 'deleteAllNotifications'])
        ->name('admin.notifications.delete-all');
    Route::delete('/admin/notifications/{notification}', [NotificationController::class, 'deleteNotification'])
        ->name('admin.notifications.delete');

    Route::get('/admin/logs', [LogController::class, 'logs'])
        ->name('admin.logs');
});
