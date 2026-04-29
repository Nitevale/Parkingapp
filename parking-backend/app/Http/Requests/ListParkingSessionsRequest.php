<?php

namespace App\Http\Requests;

use App\Enums\ParkingSessionStatus;
use App\Enums\VehicleSize;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ListParkingSessionsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => ['nullable', Rule::enum(ParkingSessionStatus::class)],
            'vehicle_size' => ['nullable', Rule::enum(VehicleSize::class)],
            'search' => ['nullable', 'string', 'max:50'],
            'sort_by' => ['nullable', Rule::in(['entry_time', 'exit_time', 'plate_number', 'total_fee'])],
            'sort_direction' => ['nullable', Rule::in(['asc', 'desc'])],
            'limit' => ['nullable', 'integer', 'min:1', 'max:100'],
        ];
    }
}
