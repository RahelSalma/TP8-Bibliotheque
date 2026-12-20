const API_URL = "http://127.0.0.1:8000/api/livres";

let tousLesLivres = [];

async function chargerLivres() {
    try {
        const response = await fetch(API_URL, {
            headers: {
                "Accept": "application/json"
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error("Erreur de chargement.");
        }

        tousLesLivres = result.data;
        afficherLivres(tousLesLivres);

    } catch (error) {
        console.error(error);
        afficherMessage("Impossible de charger les livres.", "danger");
    }
}

function afficherLivres(livres) {
    const tbody = document.getElementById("livresTableBody");
    const emptyMessage = document.getElementById("emptyMessage");

    tbody.innerHTML = "";

    if (livres.length === 0) {
        emptyMessage.classList.remove("d-none");
    } else {
        emptyMessage.classList.add("d-none");
    }

    livres.forEach(livre => {
        const ligne = document.createElement("tr");

        ligne.innerHTML = `
            <td>${livre.id}</td>
            <td>${livre.titre}</td>
            <td>${livre.auteur}</td>
            <td>${Number(livre.prix).toFixed(2)} DH</td>
            <td>${livre.quantite}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary"
                    onclick="modifierLivre(${livre.id})">
                    <i class="bi bi-pencil-square"></i>
                    Modifier
                </button>

                <button class="btn btn-sm btn-outline-danger"
                    onclick="supprimerLivre(${livre.id})">
                    <i class="bi bi-trash"></i>
                    Supprimer
                </button>
            </td>
        `;

        tbody.appendChild(ligne);
    });

    document.getElementById("totalLivres").textContent =
        tousLesLivres.length;

    const totalQuantite = tousLesLivres.reduce(
        (total, livre) => total + Number(livre.quantite),
        0
    );

    document.getElementById("totalQuantite").textContent =
        totalQuantite;
}

document.getElementById("livreForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const bouton = this.querySelector('button[type="submit"]');
        const id = document.getElementById("livreId").value;

        const livre = {
            titre: document.getElementById("titre").value.trim(),
            auteur: document.getElementById("auteur").value.trim(),
            prix: Number(document.getElementById("prix").value),
            quantite: Number(document.getElementById("quantite").value)
        };

        const url = id ? `${API_URL}/${id}` : API_URL;
        const method = id ? "PUT" : "POST";

        bouton.disabled = true;

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(livre)
            });

            const result = await response.json();

            if (!response.ok) {
                let message = "Une erreur est survenue.";

                if (result.errors) {
                    message = Object.values(result.errors)
                        .flat()
                        .join("<br>");
                } else if (result.message) {
                    message = result.message;
                }

                afficherMessage(message, "danger");
                return;
            }

            const modalElement = document.getElementById("livreModal");
            const modal = bootstrap.Modal.getInstance(modalElement);

            if (modal) {
                modal.hide();
            }

            this.reset();
            document.getElementById("livreId").value = "";

            await chargerLivres();

            afficherMessage(
                id
                    ? "Le livre a été modifié avec succès !"
                    : "Le livre a été ajouté avec succès !",
                "success"
            );

        } catch (error) {
            console.error(error);
            afficherMessage(
                "Impossible de contacter le serveur Laravel.",
                "danger"
            );

        } finally {
            bouton.disabled = false;
        }
    }
);

function modifierLivre(id) {
    const livre = tousLesLivres.find(
        livre => livre.id == id
    );

    if (!livre) {
        afficherMessage("Livre introuvable.", "danger");
        return;
    }

    document.getElementById("livreId").value = livre.id;
    document.getElementById("titre").value = livre.titre;
    document.getElementById("auteur").value = livre.auteur;
    document.getElementById("prix").value = livre.prix;
    document.getElementById("quantite").value = livre.quantite;

    document.getElementById("livreModalLabel").textContent =
        "Modifier un livre";

    const modal = new bootstrap.Modal(
        document.getElementById("livreModal")
    );

    modal.show();
}

document.getElementById("btnAjouter").addEventListener(
    "click",
    function() {
        document.getElementById("livreForm").reset();
        document.getElementById("livreId").value = "";

        document.getElementById("livreModalLabel").textContent =
            "Ajouter un livre";
    }
);

async function supprimerLivre(id) {
    const confirmation = confirm(
        "Êtes-vous sûr de vouloir supprimer ce livre ?"
    );

    if (!confirmation) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: {
                "Accept": "application/json"
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Erreur lors de la suppression."
            );
        }

        await chargerLivres();

        afficherMessage(
            "Le livre a été supprimé avec succès !",
            "success"
        );

    } catch (error) {
        console.error(error);
        afficherMessage(
            error.message || "Impossible de supprimer le livre.",
            "danger"
        );
    }
}

function afficherMessage(message, type) {
    const alertBox = document.getElementById("alertMessage");

    alertBox.className = `alert alert-${type}`;
    alertBox.innerHTML = `
        ${message}
        <button type="button"
            class="btn-close"
            data-bs-dismiss="alert"
            aria-label="Fermer">
        </button>
    `;
}

document.getElementById("searchInput").addEventListener(
    "input",
    function() {
        const recherche = this.value.toLowerCase().trim();

        const livresFiltres = tousLesLivres.filter(livre => {
            return livre.titre.toLowerCase().includes(recherche)
                || livre.auteur.toLowerCase().includes(recherche);
        });

        afficherLivres(livresFiltres);
    }
);

document.addEventListener("DOMContentLoaded", function() {
    chargerLivres();
});
