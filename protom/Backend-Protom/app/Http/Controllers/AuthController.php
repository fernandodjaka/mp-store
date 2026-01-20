<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Login API untuk React SPA (Sanctum Token)
     */
    public function login(Request $request): JsonResponse
    {
        // 1️⃣ Validasi input
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required'
        ]);

        // 2️⃣ Cari user
        $user = User::where('email', $request->email)->first();

        // 3️⃣ Validasi kredensial
        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Email atau password salah'
            ], 401);
        }

        // 4️⃣ Hapus token lama (1 user = 1 sesi login)
        $user->tokens()->delete();

        // 5️⃣ Buat token baru
        $token = $user->createToken('auth_token')->plainTextToken;

        // 6️⃣ Response ke frontend
        return response()->json([
            'message' => 'Login berhasil',
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                'role'  => $user->role, // 🔥 KUNCI ROLE FRONTEND
            ]
        ], 200);
    }

    /**
     * Logout (cabut token aktif)
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil'
        ]);
    }
}
