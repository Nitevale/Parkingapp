<?php

use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ParkingSessionController;
use App\Http\Controllers\Api\ParkingSlotController;
use Illuminate\Support\Facades\Route;

Route::get('/dashboard', [DashboardController::class, 'index']);
Route::get('/parking-slots', [ParkingSlotController::class, 'index']);
Route::get('/parking-slots/recommendation', [ParkingSlotController::class, 'recommendation']);
Route::get('/parking-sessions', [ParkingSessionController::class, 'index']);
Route::get('/parking-sessions/active', [ParkingSessionController::class, 'active']);
Route::post('/parking-sessions', [ParkingSessionController::class, 'store']);
Route::post('/parking-sessions/{parkingSession}/complete', [ParkingSessionController::class, 'complete']);
