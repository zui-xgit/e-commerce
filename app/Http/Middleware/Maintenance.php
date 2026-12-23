<?php

namespace App\Http\Middleware;

use App\Models\SiteSetting;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class Maintenance
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // A strict "=== true" never matches if the setting comes back as "1" or "true".
        $underMaintenance = filter_var(
            SiteSetting::get('maintenance_mode'),
            FILTER_VALIDATE_BOOLEAN,
        );

        // Admins can still browse the storefront (and are not logged out of the dashboard).
        if (! $underMaintenance || $request->user()?->hasRole('admin')) {
            return $next($request);
        }

        // JSON callers (cart products, search suggestions) get JSON, not a redirect to a page.
        if ($request->expectsJson()) {
            return response()->json(['message' => 'The shop is under maintenance.'], 503);
        }

        // 303 makes the browser follow the redirect with GET, even after a POST.
        return redirect()->route('maintenance', status: 303);
    }
}