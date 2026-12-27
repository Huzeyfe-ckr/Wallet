# Backlog

**Persona.** Un·e étudiant·e français·e part en stage en Turquie. Ses revenus
arrivent surtout en euros, ses dépenses se font surtout en livres turques, et le
taux de change bouge. Il faut savoir chaque jour ce qu'il reste à dépenser.

**Points** : effort relatif (1, 2, 3, 5, 8).
**Statuts** : `À faire`, `En cours`, `Fait`.

## Sprint 1 : noter (v0.1.0)

| US | En tant que stagiaire, je veux… | Afin de… | Points | Statut |
|---|---|---|---|---|
| US-01 | ajouter une dépense (montant, catégorie, date, note) | garder une trace en quelques secondes | 3 | Fait |
| US-02 | saisir en TRY ou en EUR | noter le prix tel que je l'ai payé | 3 | Fait |
| US-03 | retrouver, filtrer, modifier et supprimer mes dépenses | corriger mes erreurs | 5 | Fait |
| US-04 | garder mes données sur mon appareil | ne rien perdre et ne rien envoyer à un serveur | 3 | Fait |

## Sprint 2 : piloter (v0.2.0)

| US | En tant que stagiaire, je veux… | Afin de… | Points | Statut |
|---|---|---|---|---|
| US-05 | fixer un budget par mois et par catégorie | me donner des limites | 5 | Fait |
| US-06 | voir ce que je peux dépenser par jour | décider sur le moment | 5 | Fait |
| US-07 | noter mes rentrées d'argent et mes dates de stage | tenir jusqu'à la fin du séjour | 5 | Fait |

## Sprint 3 : comprendre (v0.3.0)

| US | En tant que stagiaire, je veux… | Afin de… | Points | Statut |
|---|---|---|---|---|
| US-16 | essayer l'app avec des données d'exemple | la découvrir sans tout saisir | 2 | Fait |
| US-08 | voir mes dépenses cumulées face à mon budget | repérer un dérapage avant la fin du mois | 5 | Fait |
| US-09 | voir la répartition par catégorie | savoir où part mon argent | 3 | Fait |
| US-10 | comparer les mois et les jours | repérer mes habitudes | 5 | Fait |
| US-11 | recevoir des conseils tirés de mes chiffres | savoir quoi ajuster | 3 | Fait |

## Sprint 4 : vivre avec (v1.0.0)

| US | En tant que stagiaire, je veux… | Afin de… | Points | Statut |
|---|---|---|---|---|
| US-12 | programmer mes dépenses fixes (loyer, factures) | ne pas les ressaisir chaque mois | 5 | Fait |
| US-13 | exporter en CSV et sauvegarder ou restaurer mes données | changer d'appareil, faire mes comptes | 3 | Fait |
| US-14 | mettre à jour le taux de change en un clic | avoir des conversions justes | 2 | Fait |
| US-15 | installer l'app sur mon téléphone et l'ouvrir hors ligne | noter une dépense sans réseau | 3 | Fait |

## Sprint 5 : voyager (v1.1.0)

| US | En tant que stagiaire, je veux… | Afin de… | Points | Statut |
|---|---|---|---|---|
| US-22 | une app qui s'appelle Wallet partout | avoir un nom compris par tout le monde | 2 | À faire |
| US-23 | saisir et afficher mes montants dans n'importe quelle devise | gérer un voyage ou un achat en dollars | 8 | À faire |
| US-24 | convertir un montant d'une devise à une autre | comparer un prix sur le moment | 3 | À faire |
| US-25 | créer mes propres catégories de dépenses | suivre ce qui compte pour moi | 5 | À faire |
| US-26 | répartir l'argent d'un poste que je mets à 0 | garder le même total sans tout recalculer | 3 | À faire |

## Plus tard

| US | En tant que stagiaire, je veux… | Afin de… | Points | Statut |
|---|---|---|---|---|
| US-17 | me fixer un objectif d'épargne (un voyage, par exemple) | financer un projet pendant le séjour | 5 | À faire |
| US-18 | partager une dépense avec mes colocataires | savoir qui doit combien | 8 | À faire |
| US-19 | importer le relevé CSV de ma banque | éviter la double saisie | 8 | À faire |
| US-20 | passer l'interface en turc ou en anglais | la partager sur place | 5 | À faire |
| US-21 | joindre la photo d'un ticket | garder une preuve d'achat | 5 | À faire |

## Critères d'acceptation

**US-01**
- Montant, catégorie et date sont obligatoires, la note est facultative.
- La date du jour est préremplie ; `12,50` et `12.50` sont acceptés.
- Un montant vide, nul ou négatif affiche un message et n'enregistre rien.

**US-02**
- La devise se choisit dans le formulaire, TRY par défaut.
- Le taux du jour de saisie est figé dans la dépense : le passé ne change pas quand le taux bouge.
- Un sélecteur affiche tous les montants en EUR ou en TRY.

**US-03**
- Les dépenses sont groupées par jour, la plus récente en premier.
- Le filtre par mois, par catégorie et par texte met à jour le total affiché.
- Une suppression peut être annulée.

**US-04**
- Les données sont là après rechargement de la page.
- Des données illisibles ne sont jamais écrasées en silence.

**US-05**
- Un total mensuel peut être réparti automatiquement, puis ajusté.
- Chaque catégorie montre dépensé, budget et reste, avec un signal à 80 % et à 100 %.

**US-06**
- Le montant du jour = budget restant ce matin ÷ jours restants, aujourd'hui compris, moins ce qui est déjà dépensé aujourd'hui.
- La prévision de fin de mois projette les dépenses courantes ; logement et factures comptent tels quels.
- Sans budget, l'app propose d'en créer un au lieu d'afficher des zéros.

**US-07**
- L'app calcule le solde, les jours restants et le montant par jour jusqu'au retour.

**US-08**
- La courbe s'arrête à aujourd'hui ; le budget est une ligne de référence.
- Survol et clavier donnent la valeur de chaque jour ; un tableau est disponible.

**US-09**
- Les catégories sont triées par montant ; le partage besoins / envies est visible.

**US-10**
- Les mois sans dépense restent visibles ; un calendrier montre l'intensité de chaque jour.

**US-11**
- Chaque conseil cite le chiffre qui le déclenche. Pas de conseil sans données suffisantes.

**US-12**
- Une dépense fixe est ajoutée une seule fois par mois, à partir de son échéance.
- Le 31 tombe le dernier jour des mois plus courts.

**US-13**
- Le CSV s'ouvre dans Excel et LibreOffice avec les accents.
- Restaurer un fichier invalide ne touche pas aux données en place.

**US-14**
- Le taux et sa date sont affichés. Hors ligne, le dernier taux connu reste utilisé.

**US-15**
- L'app s'ouvre sans réseau après une première visite, en thème clair et sombre.

**US-16**
- Un bandeau signale les données d'exemple, un bouton les efface.

**US-22**
- Le nom Wallet apparaît dans l'app, l'icône installée, les fichiers exportés et la documentation.
- Les données enregistrées sous l'ancien nom sont reprises automatiquement.

**US-23**
- Les taux viennent d'une API et se mettent à jour une fois par jour, sans action.
- Chaque dépense garde ses taux d'origine ; les données de la version 1.0 restent lisibles.
- Hors ligne, les derniers taux connus restent utilisés. Un taux de banque peut remplacer celui de l'API.

**US-24**
- Le résultat suit la saisie ; les deux devises s'échangent en un clic.
- Un montant converti peut devenir une dépense.

**US-25**
- Une catégorie se crée depuis une dépense ou depuis le budget.
- Supprimer une catégorie déplace ses dépenses dans Divers.

**US-26**
- Mettre un poste à 0 partage son montant entre les autres, au prorata, et le total ne change pas.
- Le logement et les factures ne reçoivent rien : leur montant ne se choisit pas.
- La répartition peut être annulée.
