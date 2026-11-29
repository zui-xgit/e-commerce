<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    /** The people with the customer role, with their order snapshot. */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $sort = (string) $request->input('sort', 'newest');

        $filters = [
            'search' => $search,
            'sort' => in_array($sort, ['newest', 'oldest', 'name', 'orders'], true)
                ? $sort
                : 'newest',
        ];

        $query = $this->customerQuery()
            ->with('deliveryInformation:id,user_id,phone')
            ->withCount('orders');

        if ($filters['search'] !== '') {
            $like = '%'.addcslashes($filters['search'], '%_\\').'%';

            $query->where(function ($query) use ($like): void {
                $query->where('users.name', 'like', $like)
                    ->orWhere('users.email', 'like', $like)
                    ->orWhereHas('deliveryInformation', fn ($info) => $info
                        ->where('phone', 'like', $like));
            });
        }

        match ($filters['sort']) {
            'oldest' => $query->orderBy('users.created_at'),
            'name' => $query->orderBy('users.name'),
            'orders' => $query->orderByDesc('orders_count'),
            default => $query->latest('users.created_at'),
        };

        $customers = $query->paginate(10)
            ->withQueryString()
            ->through(fn (User $user): array => [
                'uuid' => (string) $user->uuid,
                'name' => (string) $user->name,
                'email' => (string) $user->email,
                'phone' => (string) ($user->deliveryInformation?->phone ?? ''),
                'orderCount' => (int) $user->orders_count,
                'joinedAt' => $user->created_at?->toISOString() ?? '',
                'isVerified' => $user->email_verified_at !== null,
            ]);

        return Inertia::render('admin/people/customers/index', [
            'customers' => $customers,
            'filters' => $filters,
            'counts' => [
                'all' => $this->customerQuery()->count(),
                'withOrders' => $this->customerQuery()->has('orders')->count(),
            ],
        ]);
    }

    /** One customer, their saved address and their recent orders. */
    public function show(User $user): Response
    {
        $this->ensureCustomer($user);

        $user->load('deliveryInformation:id,user_id,name,company,address,city,postal_code,country,phone,email');

        $orders = Order::query()
            ->where('user_id', $user->id)
            ->latest();

        $orderCount = (clone $orders)->count();
        $fulfilledTotal = (int) (clone $orders)
            ->where('status', OrderStatus::Processed)
            ->sum('total');

        $orders = (clone $orders)
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Order $order): array => [
                'uuid' => (string) $order->uuid,
                'orderNumber' => (string) $order->order_number,
                'status' => $order->status->value,
                'total' => (int) $order->total,
                'placedAt' => $order->created_at?->toISOString() ?? '',
            ]);

        $delivery = $user->deliveryInformation;

        return Inertia::render('admin/people/customers/show', [
            'customer' => [
                'uuid' => (string) $user->uuid,
                'name' => (string) $user->name,
                'email' => (string) $user->email,
                'phone' => (string) ($delivery?->phone ?? ''),
                'isVerified' => $user->email_verified_at !== null,
                'joinedAt' => $user->created_at?->toISOString() ?? '',
                'orderCount' => $orderCount,
                'fulfilledTotal' => $fulfilledTotal,
                'delivery' => $delivery === null ? null : [
                    'name' => (string) $delivery->name,
                    'company' => (string) ($delivery->company ?? ''),
                    'address' => (string) $delivery->address,
                    'city' => (string) $delivery->city,
                    'postalCode' => (string) ($delivery->postal_code ?? ''),
                    'country' => (string) $delivery->country,
                    'phone' => (string) $delivery->phone,
                    'email' => (string) $delivery->email,
                ],
            ],
            'orders' => $orders,
        ]);
    }

    /** Permanently remove the user only; orders keep their records via the nullable FK. */
    public function destroy(Request $request, User $user): RedirectResponse
    {
        $this->ensureCustomer($user);

        if ((int) $request->user()->id === (int) $user->id) {
            return back()->withErrors([
                'customer' => 'You cannot delete your own account.',
            ]);
        }

        $name = $user->name;
        $user->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Customer ":name" deleted. Their orders were kept.', ['name' => $name]),
        ]);

        return redirect()->route('admin.customers.index');
    }

    /** Only genuine customers are in scope; privileged users are never deletable here. */
    private function customerQuery()
    {
        return User::query()
            ->whereHas('roles', fn ($roles) => $roles->where('name', 'customer'))
            ->whereDoesntHave('roles', fn ($roles) => $roles->whereIn('name', ['admin', 'staff']));
    }

    private function ensureCustomer(User $user): void
    {
        if (! $user->hasRole('customer') || $user->hasRole(['admin', 'staff'])) {
            abort(404);
        }
    }
}
