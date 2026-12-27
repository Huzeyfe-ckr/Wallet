# Cüzdan

*Cüzdan* veut dire « portefeuille » en turc. Cette app web suit le budget d'un
stage en Turquie : je gagne en euros, je dépense en livres, et je veux savoir
chaque jour ce qu'il me reste.

![Accueil : montant à dépenser aujourd'hui et courbe du mois](docs/captures/accueil.jpg)

## Ce que fait l'app

- **Noter** une dépense en livres ou en euros, avec le taux du jour figé dedans.
- **Fixer** un budget par catégorie : courses, restos, logement, factures, transport, loisirs, achats, santé.
- **Savoir** combien dépenser aujourd'hui, loyer et factures à venir déjà mis de côté.
- **Tenir** jusqu'au retour : solde, jours restants, montant par jour.
- **Comprendre** ses dépenses : courbe du mois, répartition, comparaison sur six mois, calendrier, conseils chiffrés.
- **Garder la main** sur ses données : export CSV, sauvegarde, restauration.

L'app s'installe sur un téléphone, marche hors ligne et suit le thème clair ou sombre.

| Analyses | Sur téléphone |
|---|---|
| ![Répartition des dépenses par catégorie](docs/captures/analyses.jpg) | <img src="docs/captures/mobile.jpg" alt="Accueil en thème sombre sur téléphone" width="260"> |

*Les captures montrent les données d'exemple fournies avec l'app.*

## Lancer le projet

Il faut [Node.js](https://nodejs.org) 22 ou plus récent.

```bash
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

React 19, TypeScript, Vite et Vitest. Pas de serveur, pas de compte.

## Suivi du projet

- [Backlog](docs/BACKLOG.md) : user stories, points, critères d'acceptation, suite prévue
- [Méthode de travail](docs/CONTRIBUTING.md) : branches, commits, définition de « fini »
- [Décisions techniques](docs/DECISIONS.md) : les choix et leurs raisons
- [Journal des versions](CHANGELOG.md)

## Vie privée

Les dépenses restent dans le navigateur. La seule requête réseau demande le taux
EUR/TRY à [Frankfurter](https://frankfurter.dev), quand on clique sur « Mettre à
jour », et ne contient aucune donnée personnelle.
