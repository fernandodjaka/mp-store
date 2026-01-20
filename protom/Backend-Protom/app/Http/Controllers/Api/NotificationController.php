<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\JsonResponse;

class NotificationController extends Controller
{
    /**
     * Ambil notifikasi belum dibaca
     */
    public function unread(): JsonResponse
    {
        return response()->json([
            'data' => Auth::user()->unreadNotifications
        ]);
    }

    /**
     * Tandai semua notifikasi sebagai dibaca
     */
    public function markAllAsRead(): JsonResponse
    {
        Auth::user()
            ->unreadNotifications
            ->markAsRead();

        return response()->json([
            'message' => 'Semua notifikasi telah ditandai sebagai sudah dibaca.'
        ]);
    }
}
