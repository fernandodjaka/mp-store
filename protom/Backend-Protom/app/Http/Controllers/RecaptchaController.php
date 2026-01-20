<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;

class RecaptchaController extends Controller
{
    public function verify(Request $request): JsonResponse
    {
        $request->validate([
            'token' => 'required|string',
        ]);

        $secretKey = env('RECAPTCHA_SECRET_KEY');
        $token = $request->input('token');

        $response = Http::asForm()->post('https://www.google.com/recaptcha/api/siteverify', [
            'secret' => $secretKey,
            'response' => $token,
        ]);

        $result = $response->json();

        return response()->json([
            'success' => $result['success'] ?? false,
            'score' => $result['score'] ?? null,
            'action' => $result['action'] ?? null,
        ]);
    }
}
