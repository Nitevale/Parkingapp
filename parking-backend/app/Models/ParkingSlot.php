<?php

namespace App\Models;

use App\Enums\ParkingSlotStatus;
use App\Enums\VehicleSize;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ParkingSlot extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'slot_type',
        'status',
        'priority',
        'estimated_area_sqm',
        'x_axis',
        'y_axis',
    ];

    protected function casts(): array
    {
        return [
            'slot_type' => VehicleSize::class,
            'status' => ParkingSlotStatus::class,
            'estimated_area_sqm' => 'integer',
            'priority' => 'integer',
            'x_axis' => 'decimal:2',
            'y_axis' => 'decimal:2',
        ];
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(ParkingSession::class);
    }

    public function scopeAvailable(Builder $query): Builder
    {
        return $query->where('status', ParkingSlotStatus::Available->value);
    }

    public function scopeForVehicleSize(Builder $query, VehicleSize $vehicleSize): Builder
    {
        return $query->where('slot_type', $vehicleSize->value);
    }
}
