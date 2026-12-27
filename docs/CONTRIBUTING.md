# Méthode de travail

1. Choisir une US dans [BACKLOG.md](BACKLOG.md).
2. Créer une branche depuis `develop` : `feat/us-05-budgets`.
3. Avancer par petits commits, au format [Conventional Commits](https://www.conventionalcommits.org/fr/) :
   `feat(budget): calcule le reste par catégorie (US-05)`.
4. Lancer `npm run check` (lint, tests, build).
5. Passer l'US à `Fait`, puis fusionner dans `develop` avec `git merge --no-ff` pour garder la trace de la branche.
6. En fin de sprint : mettre à jour `CHANGELOG.md`, poser un tag `vX.Y.0`, fusionner `develop` dans `main`.

| Type | Usage |
|---|---|
| `feat` | nouvelle fonction visible |
| `fix` | correction |
| `test` | tests seuls |
| `docs` | documentation |
| `refactor` | code revu sans changement visible |
| `chore`, `ci` | outils, dépendances, intégration continue |

**Une US est finie quand** ses critères d'acceptation sont remplis, que le calcul
est testé et que l'écran a été regardé sur mobile et sur ordinateur.
