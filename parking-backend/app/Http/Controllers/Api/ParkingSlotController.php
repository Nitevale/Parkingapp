<?php

namespace App\Http\Controllers\Api;

use App\Enums\ParkingSlotStatus;
use App\Enums\VehicleSize;
use App\Http\Controllers\Controller;
use App\Services\ParkingAssignmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ParkingSlotController extends Controller
{
    public function __construct(
        private readonly ParkingAssignmentService $parkingAssignmentService
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'slot_type' => ['nullable', Rule::enum(VehicleSize::class)],
            'status' => ['nullable', Rule::enum(ParkingSlotStatus::class)],
        ]);

        $query = $this->parkingAssignmentService->slotsQuery();

        if (isset($validated['slot_type'])) {
            $query->where('slot_type', $validated['slot_type']);
        }

        if (isset($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function recommendation(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'vehicle_size' => ['required', Rule::enum(VehicleSize::class)],
        ]);

        $slot = $this->parkingAssignmentService->recommendSlot(
            VehicleSize::from($validated['vehicle_size'])
        );

        return response()->json([
            'data' => $slot,
        ]);
    }
}
