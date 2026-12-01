<?php

namespace App\Http\Controllers\Admin;

use App\Enums\NotificationTone;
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
        $tab = in_array($request->input('tab'), ['all', 'unread', 'read'], true)
            ? $request->input('tab')
            : 'unread';

        $query = $request->user()->notifications();

        if ($tab === 'unread') {
            $query->whereNull('read_at');   
        } elseif ($tab === 'read') {
            $query->whereNotNull('read_at');
        }

        $notifications = $query
            ->orderByRaw('read_at IS NULL DESC')
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn (DatabaseNotification $notification): array => [
                'id'        => (string) $notification->id,
                'type'      => $notification->data['type'] ?? 'system',
                'title'     => $notification->data['title'] ?? 'Notification',
                'message'   => $notification->data['message'] ?? '',
                'href'      => $notification->data['href'] ?? null,
                'tone'      => $notification->data['tone'] ?? NotificationTone::Info->value,
                'createdAt' => $notification->created_at?->toISOString() ?? '',
                'isRead'    => $notification->read_at !== null,
            ]);

        $unreadCount = $request->user()->unreadNotifications()->count();
        $totalCount = $request->user()->notifications()->count();

        return Inertia::render('admin/settings/notifications', [
            'notifications' => $notifications,
            'counts' => [
                'unread' => $unreadCount,
                'read' => max($totalCount - $unreadCount, 0),
                'total' => $totalCount,
            ],
            'tab' => $tab,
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
