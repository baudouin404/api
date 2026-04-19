<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BankCard;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class BankCardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            BankCard::where('user_id', $request->user()->id)->get()->map(fn (BankCard $c) => $this->toApi($c)),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'numero_masque' => ['required', 'string', 'max:32'],
            'expiration' => ['required', 'date'],
            'banque' => ['required', 'string', 'max:255'],
        ]);
        $card = BankCard::create([
            ...$data,
            'user_id' => $request->user()->id,
        ]);

        return response()->json($this->toApi($card), 201);
    }

    public function show(Request $request, BankCard $bankCard): JsonResponse
    {
        abort_unless($bankCard->user_id === $request->user()->id, 404);

        return response()->json($this->toApi($bankCard));
    }

    public function destroy(Request $request, BankCard $bankCard): Response
    {
        abort_unless($bankCard->user_id === $request->user()->id, 404);
        $bankCard->delete();

        return response()->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function toApi(BankCard $c): array
    {
        return [
            'id' => $c->id,
            'user' => (string) $c->user_id,
            'numero_masque' => $c->numero_masque,
            'expiration' => $c->expiration->format('Y-m-d'),
            'banque' => $c->banque,
        ];
    }
}
