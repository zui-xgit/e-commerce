<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Throwable;

class StaffController extends Controller
{
    /** Roles this admin workspace can assign to staff. */
    private const ASSIGNABLE_ROLES = ['admin', 'staff'];

    /** People in the admin workspace: every account except customers. */
    public function index(): Response
    {
        $staffMembers = User::staffMembers()
            ->with(['roles:id,name', 'permissions:id,name'])
            ->latest('users.created_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (User $user): array => $this->payload($user));

        return Inertia::render('admin/people/staff/index', [
            'staffMembers' => $staffMembers,
            'count' => User::staffMembers()->count(),
            'availableRoles' => $this->assignableRoles(),
            'availablePermissions' => Permission::orderBy('name')->pluck('name'),
        ]);
    }

    /** One staff member's profile. */
    public function show(User $user): Response
    {
        $user = User::staffMembers()
            ->with(['roles:id,name', 'permissions:id,name'])
            ->whereKey($user->id)
            ->firstOrFail();

        return Inertia::render('admin/people/staff/show', [
            'staffMember' => $this->payload($user),
            'availableRoles' => $this->assignableRoles(),
            'availablePermissions' => Permission::orderBy('name')->pluck('name'),
        ]);
    }

    /** Add a person to the staff list. */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'confirmed', Password::defaults()],
            'role' => ['required', 'string', Rule::in(self::ASSIGNABLE_ROLES)],
            'permissions' => ['present', 'array',  Rule::prohibitedIf(fn () => $request->input('role') === 'admin')],
            'permissions.*' => ['string', Rule::exists('permissions', 'name')],

        ]);

        DB::beginTransaction();

        try {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'email_verified_at' => now(),
            ]);

            $user->assignRole($validated['role']);
            $user->syncPermissions(
                $validated['role'] === 'admin' ? [] : $validated['permissions']
            );


            DB::commit();
        } catch (Throwable $e) {
            DB::rollBack();
            report($e);

            Inertia::flash('toast', [
                'type' => 'error',
                'message' => __('An error occurred while creating the staff member. Please try again.'),
            ]);

            return back();
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Staff member created successfully.'),
        ]);

        return back();
    }

    /** Update a staff member's account details. */
    public function update(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('self-update-staff', $user); 

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'password' => ['nullable', 'confirmed', Password::defaults()],
            'role' => ['required', 'string', Rule::in(self::ASSIGNABLE_ROLES)],
            'permissions' => ['present', 'array',   Rule::prohibitedIf(fn () => $request->input('role') === 'admin')],
            'permissions.*' => ['string', Rule::exists('permissions', 'name')],
        ]);

        $changes = [
            'name' => $validated['name'],
            'email' => $validated['email'],
        ];

        if (filled($validated['password'] ?? null)) {
            $changes['password'] = Hash::make($validated['password']);
        }

        DB::beginTransaction();

        try {
            $user->update($changes);
            $user->syncRoles($validated['role']);
            $user->syncPermissions(
                $validated['role'] === 'admin' ? [] : $validated['permissions']
            );

            DB::commit();
        } catch (Throwable $e) {
            DB::rollBack();
            report($e);

            Inertia::flash('toast', [
                'type' => 'error',
                'message' => __('Could not update the staff member. Please try again.'),
            ]);

            return back();
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Staff member updated successfully.'),
        ]);

        return back();
    }

    /** Remove a staff member from the workspace. */
    public function destroy(User $user): RedirectResponse
    {

        Gate::authorize('self-delete-staff', $user);

        try {
            $user->delete();
        } catch (Throwable $e) {
            report($e);

            Inertia::flash('toast', [
                'type' => 'error',
                'message' => __('Could not delete the staff member. Please try again.'),
            ]);

            return back();
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Staff member deleted successfully.'),
        ]);

        return redirect()->route('operator.staff.index');
    }

    /** Shape of a staff member sent to the frontend. */
    private function payload(User $user): array
    {
        return [
            'uuid' => (string) $user->uuid,
            'name' => (string) $user->name,
            'email' => (string) $user->email,
            'joinedAt' => $user->created_at?->toISOString() ?? '',
            'roles' => $user->getRoleNames(),
            'permissions' => $user->getPermissionNames(),
        ];
    }

    /** Roles the admin workspace is allowed to assign. */  
    private function assignableRoles(): array
    {
        return Role::query()
            ->whereIn('name', self::ASSIGNABLE_ROLES)
            ->orderBy('name')
            ->pluck('name')
            ->all();
    }
}