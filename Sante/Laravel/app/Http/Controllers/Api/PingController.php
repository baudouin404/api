<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class PingController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'ok' => true,
            'backend' => 'laravel',
            'version' => '1',
            'domain' => 'health',
        ]);
    }
}
