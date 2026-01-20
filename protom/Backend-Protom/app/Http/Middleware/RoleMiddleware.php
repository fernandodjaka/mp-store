<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * Usage:
     *  ->middleware('role:admin')
     *  ->middleware('role:admin,staff')
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        // 1️⃣ Pastikan user sudah login
        if (! $request->user()) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 401);
        }

        // 2️⃣ Ambil role user
        $userRole = $request->user()->role;

        // 3️⃣ Validasi role
        if (! in_array($userRole, $roles, true)) {
            return response()->json([
                'message' => 'Forbidden. Role tidak memiliki akses.'
            ], 403);
        }

        // 4️⃣ Lolos
        return $next($request);
    }
}
