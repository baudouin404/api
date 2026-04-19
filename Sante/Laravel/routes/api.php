<?php

use App\Http\Controllers\Api\ActivityController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\HealthDataController;
use App\Http\Controllers\Api\MedicationController;
use App\Http\Controllers\Api\PingController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('ping', [PingController::class, 'index']);
    Route::post('auth/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('dashboard/health-summary', [DashboardController::class, 'summary']);
        Route::get('admin/dashboard/summary', [\App\Http\Controllers\Api\AdminController::class, 'summary']);
        Route::apiResource('admin/users', \App\Http\Controllers\Api\AdminUserController::class);
        Route::apiResource('health-data', HealthDataController::class);
        Route::apiResource('activities', ActivityController::class);
        Route::apiResource('medications', MedicationController::class);
    });
});
