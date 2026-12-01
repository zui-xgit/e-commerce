<?php

namespace App\Providers;

use App\Models\Order;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Access\Response;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Illuminate\Support\Facades\Gate;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->gates(); 
    }


    protected function gates(): void 
    {
        Gate::define('storefront-checkout', function (?User $user): Response {
             if($user?->hasRole('admin')){
                return Response::deny('Administrators cannot use storefront checkout.');
             }
             return Response::allow(); 
        }); 


        Gate::define('storefront-view-order', function (User $user, Order $order){
              return (int) $order->user_id === (int) $user->id
                            ? Response::allow()
                            : Response::denyAsNotFound();
        }); 


        Gate::define('self-update-staff', function(User $user, User $target){
             if($user->id === $target->id){ 
                  return Response::deny('Please visit your settings'); 
              }
              return Response::allow(); 
        }); 


        Gate::define('self-delete-staff', function (User $user, User $target){
              if($user->id === $target->id){ 
                  return Response::deny('You cannot delete your own account'); 
              }
              return Response::allow(); 
        }); 
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
