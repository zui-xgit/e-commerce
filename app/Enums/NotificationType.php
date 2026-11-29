<?php

namespace App\Enums;

enum NotificationType: string
{
    //
    case Order  = 'order';
    case Stock  = 'stock';
    case System = 'system';
}
