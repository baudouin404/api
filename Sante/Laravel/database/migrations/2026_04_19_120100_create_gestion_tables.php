<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wallets', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('nom');
            $table->string('devise', 16);
            $table->timestamps();
        });

        Schema::create('transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('wallet_id')->constrained('wallets')->cascadeOnDelete();
            $table->string('type', 32);
            $table->string('categorie');
            $table->decimal('montant', 14, 2);
            $table->date('date');
            $table->text('commentaire')->nullable();
            $table->timestamps();
        });

        Schema::create('bank_cards', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('numero_masque', 32);
            $table->date('expiration');
            $table->string('banque');
            $table->timestamps();
        });

        Schema::create('assets', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 32);
            $table->string('symbole', 32);
            $table->decimal('quantite', 20, 8);
            $table->decimal('valeur', 20, 2);
            $table->timestamps();
        });

        Schema::create('health_data', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 40);
            $table->decimal('valeur', 12, 2);
            $table->string('unite', 32);
            $table->date('date');
            $table->timestamps();
        });

        Schema::create('activities', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 120);
            $table->unsignedInteger('duree');
            $table->decimal('calories', 10, 2);
            $table->date('date');
            $table->timestamps();
        });

        Schema::create('medications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('nom');
            $table->string('dosage', 120);
            $table->string('frequence');
            $table->date('date_debut');
            $table->date('date_fin')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medications');
        Schema::dropIfExists('activities');
        Schema::dropIfExists('health_data');
        Schema::dropIfExists('assets');
        Schema::dropIfExists('bank_cards');
        Schema::dropIfExists('transactions');
        Schema::dropIfExists('wallets');
    }
};
