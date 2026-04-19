<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Asset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class AssetController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            Asset::where('user_id', $request->user()->id)->get()->map(fn (Asset $a) => $this->toApi($a)),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', 'string', 'max:32'],
            'symbole' => ['required', 'string', 'max:32'],
            'quantite' => ['required', 'numeric'],
            'valeur' => ['required', 'numeric'],
        ]);
        $a = Asset::create([
            ...$data,
            'user_id' => $request->user()->id,
        ]);

        return response()->json($this->toApi($a), 201);
    }

    public function show(Request $request, Asset $asset): JsonResponse
    {
        abort_unless($asset->user_id === $request->user()->id, 404);

        return response()->json($this->toApi($asset));
    }

    public function update(Request $request, Asset $asset): JsonResponse
    {
        abort_unless($asset->user_id === $request->user()->id, 404);
        $data = $request->validate([
            'type' => ['sometimes', 'string', 'max:32'],
            'symbole' => ['sometimes', 'string', 'max:32'],
            'quantite' => ['sometimes', 'numeric'],
            'valeur' => ['sometimes', 'numeric'],
        ]);
        $asset->update($data);

        return response()->json($this->toApi($asset->fresh()));
    }

    public function destroy(Request $request, Asset $asset): Response
    {
        abort_unless($asset->user_id === $request->user()->id, 404);
        $asset->delete();

        return response()->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function toApi(Asset $a): array
    {
        return [
            'id' => $a->id,
            'user' => (string) $a->user_id,
            'type' => $a->type,
            'symbole' => $a->symbole,
            'quantite' => (float) $a->quantite,
            'valeur' => (float) $a->valeur,
        ];
    }
}
