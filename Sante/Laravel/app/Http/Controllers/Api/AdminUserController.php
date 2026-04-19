<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AdminUserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->checkAdmin($request);
        return response()->json(User::all());
    }

    public function store(Request $request): JsonResponse
    {
        $this->checkAdmin($request);
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'type_utilisateur' => 'required|string|in:standard,admin,coach',
        ]);
        
        $validated['password'] = Hash::make($validated['password']);
        $user = User::create($validated);
        return response()->json($user, 201);
    }
    
    public function show(Request $request, User $user): JsonResponse
    {
        $this->checkAdmin($request);
        return response()->json($user);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $this->checkAdmin($request);
        $validated = $request->validate([
            'nom' => 'string|max:255',
            'email' => 'string|email|max:255|unique:users,email,'.$user->id,
            'type_utilisateur' => 'string|in:standard,admin,coach',
            'password' => 'nullable|string|min:8',
        ]);
        
        if (!empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }
        
        $user->update($validated);
        return response()->json($user);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        $this->checkAdmin($request);
        $user->delete();
        return response()->json(null, 204);
    }

    private function checkAdmin(Request $request): void
    {
        if ($request->user()->type_utilisateur !== 'admin') {
            abort(403, 'Unauthorized');
        }
    }
}
