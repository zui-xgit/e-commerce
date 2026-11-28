<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CustomerController extends Controller
{
    //

    public function index()
    {
        return Inertia::render('admin/people/customers/index');
    }

    public function show()
    {
        return Inertia::render('admin/people/customers/show');
    }
}
