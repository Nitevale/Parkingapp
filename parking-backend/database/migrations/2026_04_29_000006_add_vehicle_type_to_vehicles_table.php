<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->string('vehicle_type', 30)->nullable()->after('plate_number');
        });

        DB::table('vehicles')
            ->whereNull('vehicle_type')
            ->update([
                'vehicle_type' => DB::raw(
                    "CASE vehicle_size
                        WHEN 'motorcycle' THEN 'motorcycle'
                        WHEN 'medium' THEN 'sedan'
                        WHEN 'large' THEN 'suv'
                        WHEN 'xl' THEN 'truck'
                        ELSE 'sedan'
                    END"
                ),
            ]);

        Schema::table('vehicles', function (Blueprint $table) {
            $table->index('vehicle_type');
        });
    }

    public function down(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->dropIndex(['vehicle_type']);
            $table->dropColumn('vehicle_type');
        });
    }
};
