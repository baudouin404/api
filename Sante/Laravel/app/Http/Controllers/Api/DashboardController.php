<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\HealthData;
use App\Models\Medication;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $today = Carbon::today();

        $medsActive = Medication::where('user_id', $user->id)
            ->where(function ($q) use ($today): void {
                $q->whereNull('date_fin')->orWhere('date_fin', '>=', $today);
            })
            ->count();

        $auth = new AuthController;

        return response()->json([
            'user' => $auth->userPayload($user),
            'domain' => 'health',
            'health' => [
                'health_data_count' => HealthData::where('user_id', $user->id)->count(),
                'activities_count' => Activity::where('user_id', $user->id)->count(),
                'medications_active_count' => $medsActive,
            ],
        ]);
    }
}
