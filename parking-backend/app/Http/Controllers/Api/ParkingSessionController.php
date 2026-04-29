<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CompleteParkingSessionRequest;
use App\Http\Requests\ListParkingSessionsRequest;
use App\Http\Requests\StoreParkingSessionRequest;
use App\Models\ParkingSession;
use App\Services\ParkingSessionService;
use Illuminate\Http\JsonResponse;

class ParkingSessionController extends Controller
{
    public function __construct(
        private readonly ParkingSessionService $parkingSessionService
    ) {
    }

    public function index(ListParkingSessionsRequest $request): JsonResponse
    {
        $sessions = $this->parkingSessionService->history($request->validated());

        return response()->json([
            'data' => $sessions,
        ]);
    }

    public function active(ListParkingSessionsRequest $request): JsonResponse
    {
        $filters = array_merge($request->validated(), [
            'status' => 'active',
            'sort_by' => $request->validated()['sort_by'] ?? 'entry_time',
            'sort_direction' => $request->validated()['sort_direction'] ?? 'asc',
        ]);

        return response()->json([
            'data' => $this->parkingSessionService->history($filters),
        ]);
    }

    public function store(StoreParkingSessionRequest $request): JsonResponse
    {
        $session = $this->parkingSessionService->startSession($request->validated());

        return response()->json([
            'message' => 'Vehicle parked successfully.',
            'data' => $session,
        ], 201);
    }

    public function complete(
        CompleteParkingSessionRequest $request,
        ParkingSession $parkingSession
    ): JsonResponse {
        $session = $this->parkingSessionService->completeSession($parkingSession);

        return response()->json([
            'message' => 'Parking session completed successfully.',
            'data' => $session,
        ]);
    }
}
