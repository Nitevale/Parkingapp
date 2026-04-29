<?php

namespace App\Models;

use App\Enums\VehicleSize;
use App\Enums\VehicleType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Vehicle extends Model
{
    use HasFactory;

    protected $fillable = [
        'plate_number',
        'vehicle_type',
        'vehicle_size',
    ];

    protected function casts(): array
    {
        return [
            'vehicle_type' => VehicleType::class,
            'vehicle_size' => VehicleSize::class,
        ];
    }

    public function parkingSessions(): HasMany
    {
        return $this->hasMany(ParkingSession::class);
    }
}
