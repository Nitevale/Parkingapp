<?php

namespace App\Enums;

enum VehicleType: string
{
    case Motorcycle = 'motorcycle';
    case Sedan = 'sedan';
    case Hatchback = 'hatchback';
    case Suv = 'suv';
    case Van = 'van';
    case PickupTruck = 'pickup_truck';
    case Truck = 'truck';
    case Bus = 'bus';

    public function label(): string
    {
        return match ($this) {
            self::Motorcycle => 'Motorcycle',
            self::Sedan => 'Sedan',
            self::Hatchback => 'Hatchback',
            self::Suv => 'SUV',
            self::Van => 'Van',
            self::PickupTruck => 'Pickup Truck',
            self::Truck => 'Truck',
            self::Bus => 'Bus',
        };
    }

    public function size(): VehicleSize
    {
        return match ($this) {
            self::Motorcycle => VehicleSize::Motorcycle,
            self::Sedan, self::Hatchback => VehicleSize::Medium,
            self::Suv, self::Van, self::PickupTruck => VehicleSize::Large,
            self::Truck, self::Bus => VehicleSize::Xl,
        };
    }
}
