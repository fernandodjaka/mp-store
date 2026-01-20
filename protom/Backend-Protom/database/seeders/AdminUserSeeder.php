<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Akun Admin
        User::updateOrCreate(
            ['email' => 'admin@protom.com'], // Cek jika email ini sudah ada
            [
                'name' => 'Administrator',
                'password' => Hash::make('password123'), // Password default
                'role' => 'admin',
            ]
        );

        // 2. Akun Staff (Gudang)
        User::updateOrCreate(
            ['email' => 'staff@protom.com'],
            [
                'name' => 'Staff Gudang',
                'password' => Hash::make('password123'),
                'role' => 'staff',
            ]
        );

        // 3. Akun Owner (Pemilik Toko)
        User::updateOrCreate(
            ['email' => 'owner@protom.com'],
            [
                'name' => 'Pemilik Toko',
                'password' => Hash::make('password123'),
                'role' => 'owner',
            ]
        );
    }
}