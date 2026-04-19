<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\HealthData;
use App\Models\Medication;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $today = Carbon::today();

        $user = User::query()->updateOrCreate(
            ['email' => 'demo@gestion.app'],
            [
                'name' => 'Utilisateur démo',
                'nom' => 'Utilisateur démo',
                'password' => 'demo12345',
                'type_utilisateur' => 'standard',
            ],
        );

        if ($user->healthData()->doesntExist()) {
            HealthData::query()->create([
                'user_id' => $user->id,
                'type' => 'tension',
                'valeur' => 122,
                'unite' => 'mmHg syst.',
                'date' => Carbon::today(),
            ]);
        }

        if ($user->activities()->doesntExist()) {
            Activity::query()->create([
                'user_id' => $user->id,
                'type' => 'Marche',
                'duree' => 35,
                'calories' => 140,
                'date' => Carbon::today(),
            ]);
        }

        if ($user->medications()->doesntExist()) {
            Medication::query()->create([
                'user_id' => $user->id,
                'nom' => 'Vitamine D',
                'dosage' => '1000 UI',
                'frequence' => 'Matin',
                'date_debut' => Carbon::today()->subDays(10),
                'date_fin' => null,
            ]);
        }
    }
}
