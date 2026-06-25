<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('media_assets', function (Blueprint $table) {
            if (! Schema::hasColumn('media_assets', 'disk')) {
                $table->string('disk')->default('public')->after('path');
            }

            if (! Schema::hasColumn('media_assets', 'mime_type')) {
                $table->string('mime_type')->nullable()->after('type');
            }

            if (! Schema::hasColumn('media_assets', 'size')) {
                $table->unsignedBigInteger('size')->nullable()->after('mime_type');
            }

            if (! Schema::hasColumn('media_assets', 'original_name')) {
                $table->string('original_name')->nullable()->after('size');
            }

            if (! Schema::hasColumn('media_assets', 'metadata')) {
                $table->json('metadata')->nullable()->after('original_name');
            }

            $table->index(['tenant_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::table('media_assets', function (Blueprint $table) {
            $table->dropIndex(['tenant_id', 'type']);

            foreach (['metadata', 'original_name', 'size', 'mime_type', 'disk'] as $column) {
                if (Schema::hasColumn('media_assets', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
