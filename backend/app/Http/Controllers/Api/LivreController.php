<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Livre;
use Illuminate\Http\Request;

class LivreController extends Controller
{
    // 3(a) : Consulter tous les livres
    public function index()
    {
        $livres = Livre::all([
            'id',
            'titre',
            'auteur',
            'prix',
            'quantite'
        ]);

        return response()->json([
            'success' => true,
            'data' => $livres
        ], 200);
    }

    // 3(b) : Consulter un livre par ID
    public function show($id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'success' => false,
                'message' => 'Livre introuvable.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $livre->id,
                'titre' => $livre->titre,
                'auteur' => $livre->auteur,
                'prix' => $livre->prix,
                'quantite' => $livre->quantite
            ]
        ], 200);
    }

    // 3(c) : Ajouter un livre
    public function store(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'auteur' => 'required|string|max:150',
            'prix' => 'required|numeric|min:0',
            'quantite' => 'required|integer|min:0',
        ]);

        $livre = Livre::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Livre ajouté avec succès.',
            'data' => [
                'id' => $livre->id,
                'titre' => $livre->titre,
                'auteur' => $livre->auteur,
                'prix' => $livre->prix,
                'quantite' => $livre->quantite
            ]
        ], 201);
    }

}
