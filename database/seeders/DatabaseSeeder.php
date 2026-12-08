<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => env('ADMIN_EMAIL', 'admin@drtarekyehia.com')],
            ['name' => 'Clinic Admin', 'password' => bcrypt(env('ADMIN_PASSWORD', 'ChangeMe!2026')), 'email_verified_at' => now()],
        );

        $this->call(CmsSeeder::class);
    }
}
