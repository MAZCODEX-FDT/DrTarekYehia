<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $email = config('app.admin.email');

        // Never touch an existing login: seeding again must not reset its password.
        if (! User::where('email', $email)->exists()) {
            $password = config('app.admin.password');

            if (! $password && app()->isProduction()) {
                throw new RuntimeException('Set ADMIN_PASSWORD in .env before seeding in production.');
            }

            User::forceCreate([
                'name' => 'Clinic Admin',
                'email' => $email,
                'password' => bcrypt($password ?: 'ChangeMe!2026'),
                'email_verified_at' => now(),
            ]);
        }

        $this->call(CmsSeeder::class);
    }
}
