<?php

namespace App\Enums;

enum ParkingSessionStatus: string
{
    case Active = 'active';
    case Completed = 'completed';
}
