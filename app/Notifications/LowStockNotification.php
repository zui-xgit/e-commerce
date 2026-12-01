<?php

namespace App\Notifications;

use App\Enums\NotificationTone;
use App\Enums\NotificationType;
use App\Models\Product;
use Illuminate\Bus\Queueable;
// use Illuminate\Contracts\Queue\ShouldQueue;
// use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LowStockNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct( public Product $product) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    // public function toMail(object $notifiable): MailMessage
    // {
    //     return (new MailMessage)
    //         ->line('The introduction to the notification.')
    //         ->action('Notification Action', url('/'))
    //         ->line('Thank you for using our application!');
    // }

    /**
     * Get the array representation of the notification.
    *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
         return [
            'title'   => $this->product->stock_status->label(),
            'message' => "{$this->product->title} has {$this->product->stock} left.",
            'href'    => route('operator.products.show', $this->product->uuid, false),
            'type'    => NotificationType::Stock->value,
            'tone'    => $this->product->stock === 0
                                                    ? NotificationTone::Danger
                                                    : NotificationTone::Warning
        ];
    }   
}
