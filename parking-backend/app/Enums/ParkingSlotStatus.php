<?php

namespace App\Enums;

enum ParkingSlotStatus: string
{
    case Available = 'available';
    case Occupied = 'occupied';
    case Unavailable = 'unavailable';
}
