<?php

namespace App\Models;

use App\Enums\ParkingSessionStatus;
use App\Enums\VehicleSize;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ParkingSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'vehicle_id',
        'parking_slot_id',
        'vehicle_size',
        'base_rate',
        'extra_hours',
        'extra_fee',
        'total_fee',
        'entry_time',
        'exit_time',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'vehicle_size' => VehicleSize::class,
            'entry_time' => 'datetime',
            'exit_time' => 'datetime',
            'status' => ParkingSessionStatus::class,
            'base_rate' => 'integer',
            'extra_hours' => 'integer',
            'extra_fee' => 'integer',
            'total_fee' => 'integer',
        ];
    }

    public function parkingSlot(): BelongsTo
    {
        return $this->belongsTo(ParkingSlot::class);
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }
}
