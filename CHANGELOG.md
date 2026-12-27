# Journal des versions

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/),
versions selon [SemVer](https://semver.org/lang/fr/).

## [1.1.0] - 2026-12-27

### Ajouté
- Toutes les devises, pour saisir comme pour afficher, avec les taux relus chaque jour par API (US-23).
- Taux de ta banque, qui remplace celui lu en ligne (US-23).
- Page Convertir, d'où un montant peut devenir une dépense (US-24).
- Catégories personnelles, créées depuis une dépense, le budget ou les réglages (US-25).
- Partage du montant d'un poste mis à 0 entre les autres postes (US-26).
- Bouton « Ajouter une dépense » sur l'accueil et la page Dépenses.

### Changé
- L'app s'appelle Wallet. Les données de la version 1.0 sont reprises automatiquement (US-22).
- La navigation passe en bas de l'écran sur tablette aussi.
- La colonne « Taux » du CSV donne le taux de la devise de la dépense, pour 1 €.

## [1.0.0] - 2026-12-27

### Ajouté
- Dépenses fixes ajoutées seules chaque mois et mises de côté dans le montant du jour (US-12).
- Export CSV, sauvegarde et restauration des données (US-13).
- Taux de change mis à jour en un clic (US-14).
- App installable et utilisable hors ligne, publication sur GitHub Pages (US-15).

### Corrigé
- Le montant du jour est le même en euros et en livres quand le taux a bougé dans le mois.
- Annuler une restauration ou un effacement est bien enregistré.

## [0.3.0] - 2026-12-27

### Ajouté
- Données d'exemple pour essayer l'app (US-16).
- Courbe des dépenses cumulées face au budget et au mois précédent (US-08).
- Page Analyses : répartition par catégorie, besoins et envies (US-09).
- Comparaison des six derniers mois et calendrier d'intensité (US-10).
- Conseils tirés des chiffres du mois (US-11).

### Corrigé
- Écran vide au changement de page dans les navigateurs où `scrollTo` renvoie une promesse.
- Alerte inutile sur un loyer payé dans les limites du budget.

## [0.2.0] - 2026-12-27

### Ajouté
- Budget mensuel par catégorie, avec répartition proposée et alertes à 80 % et 100 % (US-05).
- Accueil : montant à dépenser aujourd'hui, reste du mois, prévision de fin de mois (US-06).
- Rentrées d'argent, dates du séjour, solde et montant par jour jusqu'au retour (US-07).

## [0.1.0] - 2026-12-27

### Ajouté
- Saisie d'une dépense : montant, catégorie, date, note (US-01).
- Deux devises, TRY et EUR, avec un taux figé par dépense (US-02).
- Historique par jour, filtres, recherche, modification, suppression annulable (US-03).
- Enregistrement dans le navigateur, avec copie de secours si les données sont illisibles (US-04).
