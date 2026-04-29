<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parking_slots', function (Blueprint $table) {
            $table->id();
            $table->string('code', 20)->unique();
            $table->string('slot_type', 20)->index();
            $table->string('status', 20)->default('available')->index();
            $table->unsignedInteger('priority');
            $table->unsignedInteger('estimated_area_sqm');
            $table->decimal('x_axis', 8, 2)->nullable();
            $table->decimal('y_axis', 8, 2)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parking_slots');
    }
};
