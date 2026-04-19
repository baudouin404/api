<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Medication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class MedicationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            Medication::where('user_id', $request->user()->id)->orderByDesc('date_debut')->get()->map(fn (Medication $m) => $this->toApi($m)),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'dosage' => ['required', 'string', 'max:120'],
            'frequence' => ['required', 'string', 'max:255'],
            'date_debut' => ['required', 'date'],
            'date_fin' => ['nullable', 'date'],
        ]);
        $m = Medication::create([
            ...$data,
            'user_id' => $request->user()->id,
        ]);

        return response()->json($this->toApi($m), 201);
    }

    public function show(Request $request, Medication $medication): JsonResponse
    {
        abort_unless($medication->user_id === $request->user()->id, 404);

        return response()->json($this->toApi($medication));
    }

    public function update(Request $request, Medication $medication): JsonResponse
    {
        abort_unless($medication->user_id === $request->user()->id, 404);
        $data = $request->validate([
            'nom' => ['sometimes', 'string', 'max:255'],
            'dosage' => ['sometimes', 'string', 'max:120'],
            'frequence' => ['sometimes', 'string', 'max:255'],
            'date_debut' => ['sometimes', 'date'],
            'date_fin' => ['nullable', 'date'],
        ]);
        $medication->update($data);

        return response()->json($this->toApi($medication->fresh()));
    }

    public function destroy(Request $request, Medication $medication): Response
    {
        abort_unless($medication->user_id === $request->user()->id, 404);
        $medication->delete();

        return response()->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function toApi(Medication $m): array
    {
        return [
            'id' => $m->id,
            'user' => (string) $m->user_id,
            'nom' => $m->nom,
            'dosage' => $m->dosage,
            'frequence' => $m->frequence,
            'date_debut' => $m->date_debut->format('Y-m-d'),
            'date_fin' => $m->date_fin?->format('Y-m-d'),
        ];
    }
}
