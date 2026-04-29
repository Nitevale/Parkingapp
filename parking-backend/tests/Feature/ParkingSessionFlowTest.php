<?php

namespace Tests\Feature;

use App\Enums\ParkingSessionStatus;
use App\Enums\ParkingSlotStatus;
use Database\Seeders\ParkingSlotSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ParkingSessionFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_and_completes_a_parking_session(): void
    {
        $this->seed(ParkingSlotSeeder::class);

        $entryResponse = $this->postJson('/api/parking-sessions', [
            'plate_number' => 'abc-1234',
            'vehicle_type' => 'sedan',
        ]);

        $entryResponse
            ->assertCreated()
            ->assertJsonPath('data.vehicle.plate_number', 'ABC-1234')
            ->assertJsonPath('data.vehicle.vehicle_type', 'sedan')
            ->assertJsonPath('data.vehicle_size', 'medium')
            ->assertJsonPath('data.parking_slot.code', 'M-01');

        $sessionId = $entryResponse->json('data.id');

        $this->assertDatabaseHas('parking_sessions', [
            'id' => $sessionId,
            'status' => ParkingSessionStatus::Active->value,
        ]);

        $this->assertDatabaseHas('parking_slots', [
            'code' => 'M-01',
            'status' => ParkingSlotStatus::Occupied->value,
        ]);

        $completeResponse = $this->postJson(
            sprintf('/api/parking-sessions/%s/complete', $sessionId)
        );

        $completeResponse
            ->assertOk()
            ->assertJsonPath('data.id', $sessionId)
            ->assertJsonPath('data.status', ParkingSessionStatus::Completed->value);

        $this->assertDatabaseHas('parking_slots', [
            'code' => 'M-01',
            'status' => ParkingSlotStatus::Available->value,
        ]);
    }

    public function test_dashboard_endpoint_returns_seeded_slot_summary(): void
    {
        $this->seed(ParkingSlotSeeder::class);

        $session = $this->postJson('/api/parking-sessions', [
            'plate_number' => 'rev-1001',
            'vehicle_type' => 'truck',
        ])->json('data');

        $this->postJson(sprintf('/api/parking-sessions/%s/complete', $session['id']));

        $response = $this->getJson('/api/dashboard');

        $response
            ->assertOk()
            ->assertJsonPath('summary.total_slots', 115)
            ->assertJsonPath('summary.total_vehicle_entries', 1)
            ->assertJsonPath('summary.total_vehicle_exits', 1)
            ->assertJsonPath('summary.today_revenue', 100)
            ->assertJsonPath('summary.overall_revenue', 100)
            ->assertJsonPath('slot_summary.xl.total', 15)
            ->assertJsonPath('slot_summary.large.total', 20)
            ->assertJsonPath('slot_summary.medium.total', 30)
            ->assertJsonPath('slot_summary.motorcycle.total', 50);
    }

    public function test_session_history_can_be_filtered_by_size_and_search(): void
    {
        $this->seed(ParkingSlotSeeder::class);

        $this->postJson('/api/parking-sessions', [
            'plate_number' => 'MOTO-777',
            'vehicle_type' => 'motorcycle',
        ]);

        $this->postJson('/api/parking-sessions', [
            'plate_number' => 'CAR-888',
            'vehicle_type' => 'sedan',
        ]);

        $response = $this->getJson(
            '/api/parking-sessions?vehicle_size=motorcycle&search=MOTO'
        );

        $response
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.vehicle.plate_number', 'MOTO-777')
            ->assertJsonPath('data.0.vehicle_size', 'motorcycle');
    }

    public function test_it_allows_assigning_a_specific_available_slot(): void
    {
        $this->seed(ParkingSlotSeeder::class);

        $customSlotId = \App\Models\ParkingSlot::query()
            ->where('code', 'L-03')
            ->value('id');

        $response = $this->postJson('/api/parking-sessions', [
            'plate_number' => 'SUV-321',
            'vehicle_type' => 'suv',
            'parking_slot_id' => $customSlotId,
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.vehicle_size', 'large')
            ->assertJsonPath('data.parking_slot.code', 'L-03');
    }
}
