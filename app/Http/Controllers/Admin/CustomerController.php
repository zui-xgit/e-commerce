<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use App\Models\UserDeliveryInformation;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    /** Read-only customer directory with server-side search, filters and pagination. */
    public function index(Request $request): Response
    {
        $activity = (string) $request->input('activity', 'all');
        $sort = (string) $request->input('sort', 'newest');

        $filters = [
            'search' => trim((string) $request->input('search', '')),
            'activity' => in_array($activity, ['all', 'with_orders', 'no_orders'], true)
                ? $activity
                : 'all',
            'sort' => in_array($sort, ['newest', 'most_orders', 'highest_spend'], true)
                ? $sort
                : 'newest',
        ];

        $query = User::query()
            ->role('customer')
            ->with(['deliveryInformation:id,user_id,name,phone,city,country'])
            ->withCount('orders')
            ->withSum('orders', 'total')
            ->withMax('orders', 'created_at');

        if ($filters['search'] !== '') {
            $like = $this->likePattern($filters['search']);

            $query->where(function ($query) use ($like): void {
                $query->whereRaw("name LIKE ? ESCAPE '!'", [$like])
                    ->orWhereRaw("email LIKE ? ESCAPE '!'", [$like])
                    ->orWhereHas('deliveryInformation', fn ($info) => $info
                        ->whereRaw("name LIKE ? ESCAPE '!'", [$like])
                        ->orWhereRaw("phone LIKE ? ESCAPE '!'", [$like])
                        ->orWhereRaw("city LIKE ? ESCAPE '!'", [$like]));
            });
        }

        if ($filters['activity'] === 'with_orders') {
            $query->has('orders');
        } elseif ($filters['activity'] === 'no_orders') {
            $query->doesntHave('orders');
        }

        match ($filters['sort']) {
            'most_orders' => $query->orderByDesc('orders_count')->orderBy('name'),
            'highest_spend' => $query->orderByDesc('orders_sum_total')->orderBy('name'),
            default => $query->latest('users.created_at')->orderByDesc('users.id'),
        };

        $customers = $query->paginate(10)
            ->withQueryString()
            ->through(function (User $user): array {
                $delivery = $this->relatedDelivery($user);
                $lastOrderAt = $user->orders_max_created_at;

                return [
                    'uuid' => (string) $user->uuid,
                    'name' => (string) $user->name,
                    'email' => (string) $user->email,
                    'avatar' => $user->avatar ? (string) $user->avatar : null,
                    'phone' => $delivery !== null ? (string) $delivery->phone : '',
                    'city' => $delivery !== null ? (string) $delivery->city : '',
                    'ordersCount' => (int) $user->orders_count,
                    'totalSpent' => (int) ($user->orders_sum_total ?? 0),
                    'lastOrderAt' => $lastOrderAt !== null
                        ? Carbon::parse((string) $lastOrderAt)->toISOString()
                        : null,
                    'joinedAt' => $user->created_at?->toISOString() ?? null,
                ];
            });

        $countRow = User::query()
            ->role('customer')
            ->selectRaw(
                'COUNT(*) as all_count, '.
                'COALESCE(SUM(CASE WHEN EXISTS (SELECT 1 FROM orders WHERE orders.user_id = users.id) THEN 1 ELSE 0 END), 0) as with_orders_count',
            )
            ->first();

        $allCount = (int) ($countRow?->all_count ?? 0);
        $withOrdersCount = (int) ($countRow?->with_orders_count ?? 0);

        return Inertia::render('admin/people/customers/index', [
            'customers' => $customers,
            'filters' => $filters,
            'counts' => [
                'all' => $allCount,
                'with_orders' => $withOrdersCount,
                'no_orders' => $allCount - $withOrdersCount,
            ],
        ]);
    }

    /** One customer: saved delivery details, all-order totals and order history. */
    public function show(User $user): Response
    {
        abort_unless($user->hasRole('customer'), 404);

        $user->load('deliveryInformation');
        $delivery = $this->relatedDelivery($user);

        $stats = DB::table('orders')
            ->where('user_id', $user->id)
            ->selectRaw('COUNT(*) as orders_count, COALESCE(SUM(total), 0) as total_spent, MAX(created_at) as last_order_at')
            ->first();

        $lastOrderAt = $stats?->last_order_at;

        $orders = Order::query()
            ->where('user_id', $user->id)
            ->withCount('items')
            ->latest('created_at')
            ->orderByDesc('id')
            ->paginate(10, ['*'], 'ordersPage')
            ->withQueryString()
            ->through(function (Order $order): array {
                return [
                    'uuid' => (string) $order->uuid,
                    'orderNumber' => (string) $order->order_number,
                    'status' => $order->status->value,
                    'itemCount' => (int) $order->items_count,
                    'total' => (int) $order->total,
                    'placedAt' => $order->created_at?->toISOString() ?? '',
                ];
            });

        return Inertia::render('admin/people/customers/show', [
            'customer' => [
                'uuid' => (string) $user->uuid,
                'name' => (string) $user->name,
                'email' => (string) $user->email,
                'avatar' => $user->avatar ? (string) $user->avatar : null,
                'emailVerifiedAt' => $user->email_verified_at?->toISOString() ?? null,
                'joinedAt' => $user->created_at?->toISOString() ?? null,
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
            'stats' => [
                'orderCount' => (int) ($stats?->orders_count ?? 0),
                'totalSpent' => (int) ($stats?->total_spent ?? 0),
                'lastOrderAt' => $lastOrderAt !== null
                    ? Carbon::parse((string) $lastOrderAt)->toISOString()
                    : null,
            ],
            'orders' => $orders,
        ]);
    }

    /** Build a LIKE pattern with a portable escape character. */
    private function likePattern(string $value): string
    {
        return '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $value).'%';
    }

    /** Resolve an eager-loaded relation without assuming the row exists. */
    private function relatedDelivery(User $user): ?UserDeliveryInformation
    {
        $related = $user->getRelationValue('deliveryInformation');

        return $related instanceof UserDeliveryInformation ? $related : null;
    }
}
