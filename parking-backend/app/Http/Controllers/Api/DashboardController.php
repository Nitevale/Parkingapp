<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ParkingDashboardService;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(
        private readonly ParkingDashboardService $parkingDashboardService
    ) {
    }

    public function index(): JsonResponse
    {
        return response()->json($this->parkingDashboardService->build());
    }
}
