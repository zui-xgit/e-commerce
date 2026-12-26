<?php

namespace App\Models;

use App\Models\Concerns\LogsModelEvents;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Spatie\Permission\Traits\HasRoles;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'email', 'password', 'google_id', 'avatar', 'email_verified_at'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;
    use HasUuids;
    use HasRoles;
    use LogsModelEvents;



    
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Accounts with the customer role only. Privileged users are excluded.
     *
     * @param  Builder<User>  $query
     */
    public function scopeCustomers(Builder $query): Builder
    {
        return $query
            ->whereHas('roles', fn ($roles) => $roles->where('name', 'customer'))
            ->whereDoesntHave('roles', fn ($roles) => $roles->whereIn('name', ['admin', 'staff']));
    }

    /**
     * All accounts except those with the customer role.
     *
     * @param  Builder<User>  $query
     */
    public function scopeStaffMembers(Builder $query): Builder
    {
        return $query
            ->whereDoesntHave('roles', fn ($roles) => $roles->where('name', 'customer'));
    }

    

    /**
     * Get the columns that should receive a unique identifier.
     *
     * @return array<int, string>
     */
    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    /** @return HasOne<UserDeliveryInformation, $this> */
    public function deliveryInformation(): HasOne
    {
        return $this->hasOne(UserDeliveryInformation::class);
    }

    /** @return HasMany<Order, $this> */
    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
