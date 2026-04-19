<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HealthData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class HealthDataController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            HealthData::where('user_id', $request->user()->id)->orderByDesc('date')->get()->map(fn (HealthData $h) => $this->toApi($h)),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', 'string', 'max:40'],
            'valeur' => ['required', 'numeric'],
            'unite' => ['required', 'string', 'max:32'],
            'date' => ['required', 'date'],
        ]);
        $h = HealthData::create([
            ...$data,
            'user_id' => $request->user()->id,
        ]);

        return response()->json($this->toApi($h), 201);
    }

    public function show(Request $request, HealthData $health_datum): JsonResponse
    {
        abort_unless($health_datum->user_id === $request->user()->id, 404);

        return response()->json($this->toApi($health_datum));
    }

    public function update(Request $request, HealthData $health_datum): JsonResponse
    {
        abort_unless($health_datum->user_id === $request->user()->id, 404);
        $data = $request->validate([
            'type' => ['sometimes', 'string', 'max:40'],
            'valeur' => ['sometimes', 'numeric'],
            'unite' => ['sometimes', 'string', 'max:32'],
            'date' => ['sometimes', 'date'],
        ]);
        $health_datum->update($data);

        return response()->json($this->toApi($health_datum->fresh()));
    }

    public function destroy(Request $request, HealthData $health_datum): Response
    {
        abort_unless($health_datum->user_id === $request->user()->id, 404);
        $health_datum->delete();

        return response()->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function toApi(HealthData $h): array
    {
        return [
            'id' => $h->id,
            'user' => (string) $h->user_id,
            'type' => $h->type,
            'valeur' => (float) $h->valeur,
            'unite' => $h->unite,
            'date' => $h->date->format('Y-m-d'),
        ];
    }
}
