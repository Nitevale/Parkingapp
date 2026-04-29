<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parking_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_id')->constrained()->cascadeOnDelete();
            $table->foreignId('parking_slot_id')->constrained()->restrictOnDelete();
            $table->string('vehicle_size', 20)->index();
            $table->unsignedInteger('base_rate');
            $table->unsignedInteger('extra_hours')->default(0);
            $table->unsignedInteger('extra_fee')->default(0);
            $table->unsignedInteger('total_fee');
            $table->timestamp('entry_time');
            $table->timestamp('exit_time')->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parking_sessions');
    }
};
