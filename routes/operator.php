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
use App\Http\Controllers\OperatorController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::get('/operator', [OperatorController::class, 'show'])->name('operator.show');
});

Route::middleware(['auth', 'role:admin|staff'])->group(function () {
    // OVERVIEW
    Route::get('/overview', [OverviewController::class, 'overview'])->name('operator.overview');

    // STORE
    //orders
    Route::get('/orders/index', [OrderController::class, 'index'])->name('operator.orders.index');
    Route::get('/orders/show/{order:uuid}', [OrderController::class, 'show'])->name('operator.orders.show');
    Route::post('/orders/{order:uuid}/confirm', [OrderController::class, 'confirm'])->name('operator.orders.confirm');
    Route::post('/orders/{order:uuid}/cancel', [OrderController::class, 'cancel'])->name('operator.orders.cancel');
    Route::delete('/orders/{order:uuid}', [OrderController::class, 'destroy'])->name('operator.orders.destroy')->middleware('permission:delete-order');
    Route::post('/orders/bulk-delete', [OrderController::class, 'bulkDestroy'])->name('operator.orders.bulk-destroy')->middleware('permission:delete-order');

    // products
    Route::get('/products/index', [ProductController::class, 'index'])->name('operator.products.index');
    Route::get('/products/show/{product:uuid}', [ProductController::class, 'show'])->name('operator.products.show');
    Route::post('/products', [ProductController::class, 'store'])->name('operator.products.store');
    Route::put('/products/{product:uuid}', [ProductController::class, 'update'])->name('operator.products.update');
    Route::delete('/products/{product:uuid}', [ProductController::class, 'destroy'])->name('operator.products.destroy')->middleware('permission:delete-product');
    
    // categories
    Route::get('/categories/index', [CategoryController::class, 'index'])->name('operator.categories.index');
    Route::get('/categories/show/{category:uuid}', [CategoryController::class, 'show'])->name('operator.categories.show');
    Route::post('/categories', [CategoryController::class, 'store'])->name('operator.categories.store');
    Route::put('/categories/{category:uuid}', [CategoryController::class, 'update'])->name('operator.categories.update');
    Route::delete('/categories/{category:uuid}', [CategoryController::class, 'destroy'])->name('operator.categories.destroy')->middleware('permission:delete-category');;

    // PEOPLE
    Route::get('/people/customers/index', [CustomerController::class, 'index'])
           ->name('operator.customers.index');
    Route::get('/people/customers/show/{user:uuid}', [CustomerController::class, 'show'])
           ->name('operator.customers.show');
    Route::delete('/people/customers/{user:uuid}', [CustomerController::class, 'destroy'])
           ->name('operator.customers.destroy')->middleware('permission:delete-customer');

    Route::middleware('role:admin')->group(function (){
        Route::get('/people/staff/index', [StaffController::class, 'index'])->name('operator.staff.index');
        Route::get('/people/staff/show/{user:uuid}', [StaffController::class, 'show'])->name('operator.staff.show');
        Route::post('/people/staff', [StaffController::class, 'store'])->name('operator.staff.store');
        Route::put('/people/staff/{user:uuid}', [StaffController::class, 'update'])->name('operator.staff.update');
        Route::delete('/people/staff/{user:uuid}', [StaffController::class, 'destroy'])->name('operator.staff.destroy');
    }); 


    // CONTENT
    Route::middleware('permission:manage-content')->group(function () {
        Route::get('/content/banners/index', [BannerController::class, 'index'])->name('operator.banners.index');
        Route::get('/content/banners/show/{banner:uuid}', [BannerController::class, 'show'])->name('operator.banners.show');
        Route::post('/content/banners', [BannerController::class, 'store'])->name('operator.banners.store');
        Route::put('/content/banners/{banner:uuid}', [BannerController::class, 'update'])->name('operator.banners.update');
        Route::delete('/content/banners/{banner:uuid}', [BannerController::class, 'destroy'])->name('operator.banners.destroy');
    }); 


    // SETTINGS
    Route::middleware('permission:manage-site-settings')->group(function (){
        Route::get('/site-settings', [SiteSettingsController::class, 'edit'])->name('operator.site-settings.edit');
        Route::put('/site-settings', [SiteSettingsController::class, 'update'])->name('operator.site-settings.update');
    }); 

    // notifications  
    Route::get('/notifications', [NotificationController::class, 'notifications'])
        ->name('operator.notifications');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead'])
        ->name('operator.notifications.read-all');
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markRead'])
        ->name('operator.notifications.read');
    Route::delete('/notifications', [NotificationController::class, 'deleteAllNotifications'])
        ->name('operator.notifications.delete-all');
    Route::delete('/notifications/{notification}', [NotificationController::class, 'deleteNotification'])
        ->name('operator.notifications.delete');

    // logs
    Route::middleware('permission:view-logs')->group(function () {
        Route::get('/logs', [LogController::class, 'logs'])
            ->name('operator.logs');
    }); 

});
