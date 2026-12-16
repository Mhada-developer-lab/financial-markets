<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

#[Signature('app:create-ceo-user {username=mhada-developer} {email=mhada-developer@fmwealthgain.local}')]
#[Description('Command description')]
class CreateCeoUser extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $username = (string) $this->argument('username');
        $email = (string) $this->argument('email');
        $password = (string) $this->secret('Weka password ya CEO');

        if ($password === '') {
            $this->components->error('Password is required.');

            return self::FAILURE;
        }

        $user = User::query()->updateOrCreate(
            ['username' => $username],
            [
                'name' => $username,
                'email' => $email,
                'password' => Hash::make($password),
                'email_verified_at' => now(),
                'role' => 'ceo',
                'membership_type' => 'free',
                'account_status' => 'active',
                'is_admin' => true,
            ]
        );

        $this->components->info("CEO account ready: {$user->username}");

        return self::SUCCESS;
    }
}
