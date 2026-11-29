<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Notifications\LowStockNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function notifications(Request $request): Response
    {
        $notifications = $request->user()
            ->notifications()
            ->latest()
            ->get()
            ->sortBy(fn (DatabaseNotification $notification) => $notification->read_at === null ? 0 : 1)
            ->values()
            ->map(fn (DatabaseNotification $notification): array => [
                'id' => (string) $notification->id,
                'type' => $notification->type === LowStockNotification::class
                    ? 'Low stock'
                    : class_basename($notification->type),
                'title' => $notification->data['title'] ?? 'Notification',
                'message' => $notification->data['message'] ?? '',
                'href' => $notification->data['href'] ?? null,
                'stockStatus' => $notification->data['stock_status'] ?? null,
                'createdAt' => $notification->created_at?->toISOString() ?? '',
                'isRead' => $notification->read_at !== null,
            ]);

        return Inertia::render('admin/settings/notifications', [
            'notifications' => $notifications,
            'counts' => [
                'unread' => $notifications->where('isRead', false)->count(),
                'total' => $notifications->count(),
            ],
        ]);
    }

    public function markRead(Request $request, string $notification): RedirectResponse
    {
        $request->user()
            ->unreadNotifications()
            ->findOrFail($notification)
            ->markAsRead();

        return back();
    }

    public function markAllRead(Request $request): RedirectResponse
    {
        $request->user()
            ->unreadNotifications()
            ->update(['read_at' => now()]);

        return back();
    }

    public function deleteNotification(Request $request, string $notification): RedirectResponse
    {
        $request->user()
            ->notifications()
            ->findOrFail($notification)
            ->delete();

        return back();
    }

    public function deleteAllNotifications(Request $request): RedirectResponse
    {
        $request->user()
            ->notifications()
            ->delete();

        return back();
    }
}