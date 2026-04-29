<?php

namespace App\Http\Requests;

use App\Enums\VehicleType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreParkingSessionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'plate_number' => ['required', 'string', 'max:20', 'regex:/^[A-Za-z0-9-]+$/'],
            'vehicle_type' => ['required', Rule::enum(VehicleType::class)],
            'parking_slot_id' => ['nullable', 'integer', 'exists:parking_slots,id'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('plate_number')) {
            $this->merge([
                'plate_number' => strtoupper(trim((string) $this->input('plate_number'))),
            ]);
        }
    }
}
