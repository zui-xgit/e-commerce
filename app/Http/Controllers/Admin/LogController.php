<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LogController extends Controller
{
    //

     public function logs(): Response
    {
        return Inertia::render('admin/settings/logs');
    }
}
