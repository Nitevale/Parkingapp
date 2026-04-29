<?php

namespace App\Services;

use App\Enums\ParkingSessionStatus;
use App\Enums\ParkingSlotStatus;
use App\Enums\VehicleSize;
use App\Enums\VehicleType;
use App\Models\ParkingSession;
use App\Models\ParkingSlot;

class ParkingDashboardService
{
    public function build(): array
    {
        $slots = ParkingSlot::query()->get();
        $activeSessions = ParkingSession::query()
            ->with(['vehicle', 'parkingSlot'])
            ->where('status', ParkingSessionStatus::Active->value)
            ->orderBy('entry_time')
            ->get();

        $slotSummary = [];

        foreach (VehicleSize::cases() as $vehicleSize) {
            $bySize = $slots->where('slot_type', $vehicleSize);

            $slotSummary[$vehicleSize->value] = [
                'label' => $vehicleSize->label(),
                'total' => $bySize->count(),
                'available' => $bySize->where('status', ParkingSlotStatus::Available)->count(),
                'occupied' => $bySize->where('status', ParkingSlotStatus::Occupied)->count(),
            ];
        }

        return [
            'meta' => [
                'parking_area_sqm' => 950,
                'cashier_area_sqm' => 6,
                'vehicle_sizes' => collect(VehicleSize::cases())->map(
                    fn (VehicleSize $size) => [
                        'value' => $size->value,
                        'label' => $size->label(),
                        'estimated_area_sqm' => $size->estimatedArea(),
                        'base_rate' => $size->baseRate(),
                    ]
                )->values(),
                'vehicle_types' => collect(VehicleType::cases())->map(
                    fn (VehicleType $type) => [
                        'value' => $type->value,
                        'label' => $type->label(),
                        'vehicle_size' => $type->size()->value,
                        'vehicle_size_label' => $type->size()->label(),
                    ]
                )->values(),
            ],
            'summary' => [
                'total_slots' => $slots->count(),
                'available_slots' => $slots->where('status', ParkingSlotStatus::Available)->count(),
                'occupied_slots' => $slots->where('status', ParkingSlotStatus::Occupied)->count(),
                'active_sessions' => $activeSessions->count(),
                'total_vehicle_entries' => ParkingSession::query()->count(),
                'total_vehicle_exits' => ParkingSession::query()
                    ->where('status', ParkingSessionStatus::Completed->value)
                    ->count(),
                'today_revenue' => ParkingSession::query()
                    ->where('status', ParkingSessionStatus::Completed->value)
                    ->whereDate('exit_time', now()->toDateString())
                    ->sum('total_fee'),
                'overall_revenue' => ParkingSession::query()
                    ->where('status', ParkingSessionStatus::Completed->value)
                    ->sum('total_fee'),
            ],
            'slot_summary' => $slotSummary,
            'active_sessions' => $activeSessions,
        ];
    }
}
