<?php

namespace App\Enums;

enum VehicleSize: string
{
    case Motorcycle = 'motorcycle';
    case Medium = 'medium';
    case Large = 'large';
    case Xl = 'xl';

    public function label(): string
    {
        return match ($this) {
            self::Motorcycle => 'Motorcycle',
            self::Medium => 'Medium',
            self::Large => 'Large',
            self::Xl => 'XL',
        };
    }

    public function baseRate(): int
    {
        return match ($this) {
            self::Motorcycle => 30,
            self::Medium => 50,
            self::Large => 80,
            self::Xl => 100,
        };
    }

    public function estimatedArea(): int
    {
        return match ($this) {
            self::Motorcycle => 3,
            self::Medium => 10,
            self::Large => 12,
            self::Xl => 15,
        };
    }
}
