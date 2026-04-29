<?php

namespace App\Services;

use App\Enums\VehicleSize;
use Carbon\CarbonInterface;

class ParkingPricingService
{
    private const INCLUDED_HOURS = 3;
    private const SUCCEEDING_HOURLY_RATE = 20;

    public function calculate(
        VehicleSize $vehicleSize,
        CarbonInterface $entryTime,
        CarbonInterface $exitTime
    ): array {
        $durationInMinutes = max($entryTime->diffInMinutes($exitTime), 0);
        $includedMinutes = self::INCLUDED_HOURS * 60;
        $extraMinutes = max($durationInMinutes - $includedMinutes, 0);
        $extraHours = (int) ceil($extraMinutes / 60);
        $baseRate = $vehicleSize->baseRate();
        $extraFee = $extraHours * self::SUCCEEDING_HOURLY_RATE;

        return [
            'base_rate' => $baseRate,
            'extra_hours' => $extraHours,
            'extra_fee' => $extraFee,
            'total_fee' => $baseRate + $extraFee,
            'duration_minutes' => $durationInMinutes,
        ];
    }
}
