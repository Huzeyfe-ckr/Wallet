# Wallet

[![CI](https://github.com/Huzeyfe-ckr/Wallet/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Huzeyfe-ckr/Wallet/actions/workflows/ci.yml)

**[Ouvrir l'app](https://huzeyfe-ckr.github.io/Wallet/)** : gratuite, sans compte, avec un exemple pour l'essayer.

Cette app web suit le budget d'un stage en Turquie : je gagne en euros, je
dépense en livres, et je veux savoir chaque jour ce qu'il me reste.

![Accueil : montant à dépenser aujourd'hui et courbe du mois](docs/captures/accueil.jpg)

## Ce que fait l'app

- **Noter** une dépense dans n'importe quelle devise, avec le taux du jour figé dedans.
- **Convertir** une somme entre plus de 150 devises, puis la noter en dépense si besoin.
- **Fixer** un budget par catégorie : courses, restos, logement, factures, transport, loisirs, achats, santé, et celles que tu crées.
- **Répartir** : un poste mis à 0 partage son argent entre les autres, le total ne bouge pas.
- **Savoir** combien dépenser aujourd'hui, loyer et factures à venir déjà mis de côté.
- **Tenir** jusqu'au retour : solde, jours restants, montant par jour.
- **Comprendre** ses dépenses : courbe du mois, répartition, comparaison sur six mois, calendrier, conseils chiffrés.
- **Garder la main** sur ses données : export CSV, sauvegarde, restauration.

L'app marche hors ligne après une première visite et suit le thème clair ou sombre.

![Convertisseur : 100 euros en livres et dans d'autres devises](docs/captures/convertir.jpg)

| Analyses | Sur téléphone |
|---|---|
| ![Répartition des dépenses par catégorie](docs/captures/analyses.jpg) | <img src="docs/captures/mobile.jpg" alt="Accueil en thème sombre sur téléphone" width="260"> |

*Les captures montrent les données d'exemple fournies avec l'app.*

## Bien démarrer

1. Ouvre la page Budget et donne ton total du mois : « Répartir » propose un montant par poste.
2. Mets à 0 ce qui ne te concerne pas. L'argent libéré va aux autres postes, sauf logement et factures.
3. Ajoute tes dépenses fixes, tes rentrées d'argent et tes dates de séjour.
4. Note chaque dépense avec le bouton **+**. L'accueil dit ce qu'il reste pour aujourd'hui.

### Sur un téléphone

| Téléphone | Installation |
|---|---|
| iPhone | ouvrir l'app dans Safari, puis Partager > « Sur l'écran d'accueil » |
| Android | ouvrir l'app dans Chrome, puis menu ⋮ > « Installer l'application » ou « Ajouter à l'écran d'accueil » |

Chaque appareil garde ses propres données. Pour en changer : Réglages >
Sauvegarder sur l'ancien, puis Restaurer sur le nouveau.

## Taux de change

Les taux viennent de l'API publique et sans clé de [Frankfurter](https://frankfurter.dev).
L'app les relit une fois par jour. Sans réseau, elle garde les derniers connus.
Le taux de ta banque peut les remplacer, dans les réglages. Une dépense garde le
taux du jour où tu l'as notée.

## Lancer le projet

Il faut [Node.js](https://nodejs.org) 22 ou plus récent.

```bash
git clone https://github.com/Huzeyfe-ckr/Wallet.git
cd Wallet
npm install
npm run dev
```

| Commande | Effet |
|---|---|
| `npm run dev` | serveur de développement |
| `npm test` | tests |
| `npm run check` | lint, tests et build, comme la CI |
| `npm run build` | version de production dans `dist/` |

## Organisation du code

```
src/
  domain/      calculs purs et testés : argent, dates, budget, séries, conseils
  state/       données de l'app et actions possibles
  storage/     navigateur, fichiers, taux de change
  charts/      graphiques en SVG
  components/  formulaires, listes, fenêtres
  pages/       un fichier par écran
```

React 19, TypeScript, Vite et Vitest. Pas de serveur : chaque envoi sur `main`
passe les tests, puis met l'app à jour sur GitHub Pages.

## Suivi du projet

- [Backlog](docs/BACKLOG.md) : user stories, points, critères d'acceptation, suite prévue
- [Méthode de travail](docs/CONTRIBUTING.md) : branches, commits, définition de « fini »
- [Décisions techniques](docs/DECISIONS.md) : les choix et leurs raisons
- [Journal des versions](CHANGELOG.md)

## Vie privée

Les dépenses restent dans le navigateur. La seule requête réseau demande les taux
de change, une fois par jour ou quand on clique sur « Mettre à jour ». Elle ne
contient aucune donnée personnelle.
