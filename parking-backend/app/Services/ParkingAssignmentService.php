<?php

namespace App\Services;

use App\Enums\VehicleSize;
use App\Exceptions\NoAvailableParkingSlotException;
use App\Models\ParkingSlot;
use Illuminate\Database\Eloquent\Builder;

class ParkingAssignmentService
{
    public function slotsQuery(): Builder
    {
        return ParkingSlot::query()->orderBy('priority')->orderBy('code');
    }

    public function recommendSlot(VehicleSize $vehicleSize): ParkingSlot
    {
        $slot = $this->slotsQuery()
            ->available()
            ->forVehicleSize($vehicleSize)
            ->first();

        if ($slot === null) {
            throw new NoAvailableParkingSlotException(
                sprintf('No available %s parking slot was found.', $vehicleSize->label())
            );
        }

        return $slot;
    }
}
