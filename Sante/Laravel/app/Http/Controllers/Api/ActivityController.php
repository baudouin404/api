<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ActivityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            Activity::where('user_id', $request->user()->id)->orderByDesc('date')->get()->map(fn (Activity $a) => $this->toApi($a)),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', 'string', 'max:120'],
            'duree' => ['required', 'integer', 'min:0'],
            'calories' => ['required', 'numeric'],
            'date' => ['required', 'date'],
        ]);
        $a = Activity::create([
            ...$data,
            'user_id' => $request->user()->id,
        ]);

        return response()->json($this->toApi($a), 201);
    }

    public function show(Request $request, Activity $activity): JsonResponse
    {
        abort_unless($activity->user_id === $request->user()->id, 404);

        return response()->json($this->toApi($activity));
    }

    public function update(Request $request, Activity $activity): JsonResponse
    {
        abort_unless($activity->user_id === $request->user()->id, 404);
        $data = $request->validate([
            'type' => ['sometimes', 'string', 'max:120'],
            'duree' => ['sometimes', 'integer', 'min:0'],
            'calories' => ['sometimes', 'numeric'],
            'date' => ['sometimes', 'date'],
        ]);
        $activity->update($data);

        return response()->json($this->toApi($activity->fresh()));
    }

    public function destroy(Request $request, Activity $activity): Response
    {
        abort_unless($activity->user_id === $request->user()->id, 404);
        $activity->delete();

        return response()->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function toApi(Activity $a): array
    {
        return [
            'id' => $a->id,
            'user' => (string) $a->user_id,
            'type' => $a->type,
            'duree' => $a->duree,
            'calories' => (float) $a->calories,
            'date' => $a->date->format('Y-m-d'),
        ];
    }
}
