<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Wallet;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class WalletController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $items = Wallet::where('user_id', $request->user()->id)->get()->map(fn (Wallet $w) => $this->toApi($w));

        return response()->json($items);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'devise' => ['required', 'string', 'max:16'],
        ]);
        $wallet = Wallet::create([
            ...$data,
            'user_id' => $request->user()->id,
        ]);

        return response()->json($this->toApi($wallet), 201);
    }

    public function show(Request $request, Wallet $wallet): JsonResponse
    {
        abort_unless($wallet->user_id === $request->user()->id, 404);

        return response()->json($this->toApi($wallet));
    }

    public function update(Request $request, Wallet $wallet): JsonResponse
    {
        abort_unless($wallet->user_id === $request->user()->id, 404);
        $data = $request->validate([
            'nom' => ['sometimes', 'string', 'max:255'],
            'devise' => ['sometimes', 'string', 'max:16'],
        ]);
        $wallet->update($data);

        return response()->json($this->toApi($wallet->fresh()));
    }

    public function destroy(Request $request, Wallet $wallet): Response
    {
        abort_unless($wallet->user_id === $request->user()->id, 404);
        $wallet->delete();

        return response()->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function toApi(Wallet $w): array
    {
        return [
            'id' => $w->id,
            'user' => (string) $w->user_id,
            'nom' => $w->nom,
            'devise' => $w->devise,
        ];
    }
}
