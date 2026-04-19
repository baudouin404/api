<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Wallet;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class TransactionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $q = Transaction::query()->whereHas('wallet', fn ($w) => $w->where('user_id', $request->user()->id));
        if ($request->filled('wallet_id')) {
            $walletId = $request->query('wallet_id');
            $this->assertWalletOwned($request, (string) $walletId);
            $q->where('wallet_id', $walletId);
        }

        return response()->json($q->orderByDesc('date')->get()->map(fn (Transaction $t) => $this->toApi($t)));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'wallet_id' => ['required', 'uuid'],
            'type' => ['required', 'string', 'max:32'],
            'categorie' => ['required', 'string', 'max:255'],
            'montant' => ['required', 'numeric'],
            'date' => ['required', 'date'],
            'commentaire' => ['nullable', 'string'],
        ]);
        $this->assertWalletOwned($request, $data['wallet_id']);
        $t = Transaction::create($data);

        return response()->json($this->toApi($t), 201);
    }

    public function show(Request $request, Transaction $transaction): JsonResponse
    {
        $t = $this->findOwned($request, $transaction);

        return response()->json($this->toApi($t));
    }

    public function update(Request $request, Transaction $transaction): JsonResponse
    {
        $t = $this->findOwned($request, $transaction);
        $data = $request->validate([
            'wallet_id' => ['sometimes', 'uuid'],
            'type' => ['sometimes', 'string', 'max:32'],
            'categorie' => ['sometimes', 'string', 'max:255'],
            'montant' => ['sometimes', 'numeric'],
            'date' => ['sometimes', 'date'],
            'commentaire' => ['nullable', 'string'],
        ]);
        if (isset($data['wallet_id'])) {
            $this->assertWalletOwned($request, $data['wallet_id']);
        }
        $t->update($data);

        return response()->json($this->toApi($t->fresh()));
    }

    public function destroy(Request $request, Transaction $transaction): Response
    {
        $t = $this->findOwned($request, $transaction);
        $t->delete();

        return response()->noContent();
    }

    private function assertWalletOwned(Request $request, string $walletId): void
    {
        Wallet::where('user_id', $request->user()->id)->whereKey($walletId)->firstOrFail();
    }

    private function findOwned(Request $request, Transaction $transaction): Transaction
    {
        $transaction->loadMissing('wallet');
        abort_unless($transaction->wallet->user_id === $request->user()->id, 404);

        return $transaction;
    }

    /**
     * @return array<string, mixed>
     */
    private function toApi(Transaction $t): array
    {
        return [
            'id' => $t->id,
            'wallet' => $t->wallet_id,
            'type' => $t->type,
            'categorie' => $t->categorie,
            'montant' => (float) $t->montant,
            'date' => $t->date->format('Y-m-d'),
            'commentaire' => $t->commentaire ?? '',
        ];
    }
}
