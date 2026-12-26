<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;

class LogController extends Controller
{
    private const EVENTS = ['created', 'updated', 'deleted', 'restored'];

    private const RANGES = ['today', '7d', '30d', 'all'];

    public function logs(Request $request): Response
    {
        $filters = $request->validate([
            'event' => ['nullable', Rule::in(self::EVENTS)],
            'q' => ['nullable', 'string', 'max:120'],
            'range' => ['nullable', Rule::in(self::RANGES)],
        ]);

        $range = $filters['range'] ?? 'all';
        $search = trim((string) ($filters['q'] ?? ''));
        $event = $filters['event'] ?? null;

        // Date scoping is the only shared base: event facets stay meaningful
        // while event/search narrow the ledger without reshaping the select.
        $base = Activity::query();

        if ($range === 'today') {
            $base->where('created_at', '>=', now()->startOfDay());
        } elseif ($range === '7d') {
            $base->where('created_at', '>=', now()->subDays(7)->startOfDay());
        } elseif ($range === '30d') {
            $base->where('created_at', '>=', now()->subDays(30)->startOfDay());
        }

        // GROUP BY with a single aggregate is valid under both MySQL's
        // ONLY_FULL_GROUP_BY and PostgreSQL's strict grouping rules.
        $windowTotal = (int) $base->clone()->count();

        $events = $base->clone()
            ->select('event', DB::raw('count(*) as total'))
            ->whereNotNull('event')
            ->groupBy('event')
            ->orderBy('event')
            ->pluck('total', 'event');

        if ($event !== null) {
            $base->where('event', $event);
        }

        if ($search !== '') {
            // LOWER() + LIKE works identically on MySQL and PostgreSQL; ESCAPE '!'
            // avoids backslash-literal differences between the two engines.
            $needle = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($search));
            $base->whereRaw("LOWER(description) LIKE ? ESCAPE '!'", ['%'.$needle.'%']);
        }

        $logs = $base->clone()
            ->with([
                'causer' => fn (MorphTo $morphTo) => $morphTo->morphWith([
                    User::class => ['roles'],
                ]),
                'subject',
            ])
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Activity $activity): array => self::payload($activity));

        return Inertia::render('admin/settings/logs', [
            'logs' => $logs,
            'filters' => [
                'event' => $event,
                'q' => $search !== '' ? $search : null,
                'range' => $range,
            ],
            'facets' => [
                'events' => $events->map(fn ($total, string $eventName): array => [
                    'key' => $eventName,
                    'total' => (int) $total,
                ])->values()->all(),
            ],
            'totals' => [
                'window' => $windowTotal,
                'filtered' => $logs->total(),
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private static function payload(Activity $activity): array
    {
        // Only updates carry both the before and after attribute snapshots;
        // create/delete events have a single side and should not render as a diff.
        $changes = $activity->event === 'updated'
            ? ($activity->attribute_changes?->all() ?? [])
            : [];
        $properties = $activity->properties?->all() ?? [];

        $causer = $activity->causer;
        $subject = $activity->subject;
        $subjectType = is_string($activity->subject_type) ? class_basename($activity->subject_type) : null;
        $role = $causer instanceof User ? $causer->getRoleNames()->implode(', ') : null;

        return [
            'id' => $activity->id,
            'description' => $activity->description,
            'model' => $activity->log_name !== null
                ? Str::headline($activity->log_name)
                : ($subjectType ?? 'System'),
            'event' => $activity->event,
            'causer' => $causer !== null ? [
                'name' => is_string($causer->getAttribute('name')) && trim($causer->getAttribute('name')) !== ''
                    ? trim($causer->getAttribute('name'))
                    : class_basename($causer).' #'.$causer->getKey(),
                'role' => $role !== null && $role !== '' ? $role : null,
            ] : null,
            'subject' => [
                'type' => $subjectType,
                'id' => $activity->subject_id,
                'label' => $subject !== null
                    ? self::subjectLabel($subject, $subjectType, $activity->subject_id)
                    : ($subjectType !== null && $activity->subject_id !== null
                        ? "{$subjectType} #{$activity->subject_id}"
                        : null),
            ],
            'createdAt' => $activity->created_at?->toISOString() ?? '',
            'changes' => [
                'old' => is_array($changes['old'] ?? null) ? $changes['old'] : [],
                'new' => is_array($changes['attributes'] ?? null) ? $changes['attributes'] : [],
            ],
            'properties' => $properties,
        ];
    }

    private static function subjectLabel(Model $subject, ?string $type, mixed $id): string
    {
        foreach (['title', 'name', 'key'] as $attribute) {
            $value = $subject->getAttribute($attribute);

            if (is_string($value) && trim($value) !== '') {
                return trim($value);
            }
        }

        return $type !== null && $id !== null ? "{$type} #{$id}" : ($type ?? class_basename($subject));
    }
}
