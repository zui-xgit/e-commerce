<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificationController extends Controller
{
    
    public function notifications() 
    {
        return Inertia::render('admin/settings/notifications');
    }
}
