<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\HealthData;
use App\Models\Medication;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        if ($user->type_utilisateur !== 'admin') {
            abort(403, 'Unauthorized');
        }

        $auth = new AuthController();
        
        return response()->json([
            'user' => $auth->userPayload($user),
            'domain' => 'health',
            'admin' => true,
            'health' => [
                'users_count' => User::count(),
                'health_data_count' => HealthData::count(),
                'activities_count' => Activity::count(),
                'medications_count' => Medication::count(),
            ],
        ]);
    }
}
