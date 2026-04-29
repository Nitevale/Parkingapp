<?php

namespace Database\Seeders;

use App\Enums\ParkingSlotStatus;
use App\Enums\VehicleSize;
use App\Models\ParkingSlot;
use Illuminate\Database\Seeder;

class ParkingSlotSeeder extends Seeder
{
    public function run(): void
    {
        $definitions = [
            ['prefix' => 'XL', 'size' => VehicleSize::Xl, 'count' => 15],
            ['prefix' => 'L', 'size' => VehicleSize::Large, 'count' => 20],
            ['prefix' => 'M', 'size' => VehicleSize::Medium, 'count' => 30],
            ['prefix' => 'MC', 'size' => VehicleSize::Motorcycle, 'count' => 50],
        ];

        $priority = 1;

        foreach ($definitions as $definition) {
            for ($index = 1; $index <= $definition['count']; $index++) {
                ParkingSlot::query()->updateOrCreate(
                    ['code' => sprintf('%s-%02d', $definition['prefix'], $index)],
                    [
                        'slot_type' => $definition['size']->value,
                        'status' => ParkingSlotStatus::Available->value,
                        'priority' => $priority,
                        'estimated_area_sqm' => $definition['size']->estimatedArea(),
                    ]
                );

                $priority++;
            }
        }
    }
}
