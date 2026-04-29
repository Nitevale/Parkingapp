<?php

namespace App\Services;

use App\Enums\ParkingSessionStatus;
use App\Enums\ParkingSlotStatus;
use App\Enums\VehicleSize;
use App\Enums\VehicleType;
use App\Exceptions\NoAvailableParkingSlotException;
use App\Models\ParkingSession;
use App\Models\ParkingSlot;
use App\Models\Vehicle;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ParkingSessionService
{
    public function __construct(
        private readonly ParkingPricingService $parkingPricingService
    ) {
    }

    public function activeSessions(): Collection
    {
        return $this->historyQuery([
            'status' => ParkingSessionStatus::Active->value,
            'sort_by' => 'entry_time',
            'sort_direction' => 'asc',
        ])->get();
    }

    public function history(array $filters): Collection
    {
        return $this->historyQuery($filters)->get();
    }

    public function historyQuery(array $filters): Builder
    {
        $sortBy = $filters['sort_by'] ?? 'entry_time';
        $sortDirection = $filters['sort_direction'] ?? 'desc';
        $limit = (int) ($filters['limit'] ?? 25);

        $query = ParkingSession::query()
            ->with(['parkingSlot', 'vehicle'])
            ->join('vehicles', 'vehicles.id', '=', 'parking_sessions.vehicle_id')
            ->select('parking_sessions.*');

        if (! empty($filters['status'])) {
            $query->where('parking_sessions.status', $filters['status']);
        }

        if (! empty($filters['vehicle_size'])) {
            $query->where('parking_sessions.vehicle_size', $filters['vehicle_size']);
        }

        if (! empty($filters['search'])) {
            $search = mb_strtoupper(trim((string) $filters['search']));

            $query->where(function (Builder $builder) use ($search): void {
                $builder
                    ->whereRaw('UPPER(vehicles.plate_number) LIKE ?', ['%' . $search . '%'])
                    ->orWhereHas('parkingSlot', function (Builder $slotBuilder) use ($search): void {
                        $slotBuilder->whereRaw('UPPER(code) LIKE ?', ['%' . $search . '%']);
                    });
            });
        }

        $sortColumn = match ($sortBy) {
            'plate_number' => 'vehicles.plate_number',
            'exit_time' => 'parking_sessions.exit_time',
            'total_fee' => 'parking_sessions.total_fee',
            default => 'parking_sessions.entry_time',
        };

        return $query
            ->orderBy($sortColumn, $sortDirection)
            ->limit($limit);
    }

    public function startSession(array $payload): ParkingSession
    {
        return DB::transaction(function () use ($payload): ParkingSession {
            $vehicleType = VehicleType::from($payload['vehicle_type']);
            $vehicleSize = $vehicleType->size();
            $plateNumber = strtoupper($payload['plate_number']);

            $vehicle = Vehicle::query()->firstOrCreate(
                ['plate_number' => $plateNumber],
                [
                    'vehicle_type' => $vehicleType->value,
                    'vehicle_size' => $vehicleSize->value,
                ]
            );

            if (
                $vehicle->vehicle_size !== $vehicleSize
                || $vehicle->vehicle_type !== $vehicleType
            ) {
                $vehicle->update([
                    'vehicle_type' => $vehicleType->value,
                    'vehicle_size' => $vehicleSize->value,
                ]);
            }

            $hasActiveSession = ParkingSession::query()
                ->where('vehicle_id', $vehicle->id)
                ->where('status', ParkingSessionStatus::Active->value)
                ->exists();

            if ($hasActiveSession) {
                throw ValidationException::withMessages([
                    'plate_number' => ['This vehicle already has an active parking session.'],
                ]);
            }

            $slot = $this->resolveParkingSlot($vehicleSize, $payload['parking_slot_id'] ?? null);

            $slot->update([
                'status' => ParkingSlotStatus::Occupied->value,
            ]);

            return ParkingSession::query()
                ->create([
                    'vehicle_id' => $vehicle->id,
                    'parking_slot_id' => $slot->id,
                    'vehicle_size' => $vehicleSize->value,
                    'base_rate' => $vehicleSize->baseRate(),
                    'extra_hours' => 0,
                    'extra_fee' => 0,
                    'total_fee' => $vehicleSize->baseRate(),
                    'entry_time' => now(),
                    'status' => ParkingSessionStatus::Active->value,
                ])
                ->load(['parkingSlot', 'vehicle']);
        });
    }

    private function resolveParkingSlot(VehicleSize $vehicleSize, ?int $parkingSlotId): ParkingSlot
    {
        if ($parkingSlotId !== null) {
            $slot = ParkingSlot::query()
                ->lockForUpdate()
                ->find($parkingSlotId);

            if ($slot === null) {
                throw ValidationException::withMessages([
                    'parking_slot_id' => ['The selected parking slot could not be found.'],
                ]);
            }

            if ($slot->slot_type !== $vehicleSize) {
                throw ValidationException::withMessages([
                    'parking_slot_id' => ['The selected slot does not match the vehicle size.'],
                ]);
            }

            if ($slot->status !== ParkingSlotStatus::Available) {
                throw ValidationException::withMessages([
                    'parking_slot_id' => ['The selected slot is no longer available.'],
                ]);
            }

            return $slot;
        }

        $slot = ParkingSlot::query()
            ->available()
            ->forVehicleSize($vehicleSize)
            ->orderBy('priority')
            ->orderBy('code')
            ->lockForUpdate()
            ->first();

        if ($slot === null) {
            throw new NoAvailableParkingSlotException(
                sprintf('No available %s parking slot was found.', $vehicleSize->label())
            );
        }

        return $slot;
    }

    public function completeSession(ParkingSession $parkingSession): ParkingSession
    {
        if ($parkingSession->status !== ParkingSessionStatus::Active) {
            throw ValidationException::withMessages([
                'parking_session' => ['Only active parking sessions can be completed.'],
            ]);
        }

        return DB::transaction(function () use ($parkingSession): ParkingSession {
            $parkingSession->refresh();

            if ($parkingSession->status !== ParkingSessionStatus::Active) {
                throw ValidationException::withMessages([
                    'parking_session' => ['This parking session has already been completed.'],
                ]);
            }

            $exitTime = now();
            $pricing = $this->parkingPricingService->calculate(
                $parkingSession->vehicle_size,
                $parkingSession->entry_time,
                $exitTime
            );

            $parkingSession->update([
                'base_rate' => $pricing['base_rate'],
                'extra_hours' => $pricing['extra_hours'],
                'extra_fee' => $pricing['extra_fee'],
                'total_fee' => $pricing['total_fee'],
                'exit_time' => $exitTime,
                'status' => ParkingSessionStatus::Completed->value,
            ]);

            $parkingSession->parkingSlot()->update([
                'status' => ParkingSlotStatus::Available->value,
            ]);

            return $parkingSession->load(['parkingSlot', 'vehicle']);
        });
    }
}
