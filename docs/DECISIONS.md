# Décisions techniques

**Montants en centimes entiers.** Les nombres à virgule font des erreurs
d'arrondi (`0.1 + 0.2`). Chaque montant est un entier, en centimes ou en kuruş.

**Taux figé par dépense.** La livre baisse vite. Un café payé en février garde le
taux de février : son prix en euros ne change plus ensuite.

**L'euro comme pivot.** L'app garde une seule table, le nombre d'unités de chaque
devise pour 1 euro. Dollar vers livre passe par l'euro. Une dépense ne fige que
les taux utiles : sa devise, celle du budget et la livre.

**Un poste à 0 se partage au prorata.** Les plus gros postes reçoivent plus. Le
logement et les factures ne reçoivent rien, car leur montant ne se choisit pas.

**Un seul calcul, deux affichages.** Les totaux et les graphiques se calculent
dans la devise du budget, puis se convertissent au taux du jour. Sans cette
règle, l'accueil donnait 5 € par jour en euros et l'équivalent de 7 € en livres.
La page Dépenses, elle, montre les montants tels qu'ils ont été payés : son total
en livres peut donc différer légèrement de celui de l'accueil.

**Pas de serveur.** Les données restent dans le navigateur (`localStorage`). Rien
à héberger, rien à protéger, et l'app marche hors ligne. En échange, il faut
faire des sauvegardes.

**Graphiques en SVG, sans bibliothèque.** Quatre graphiques simples ne justifient
pas une dépendance. Chacun se lit au survol, au clavier et en tableau. Les deux
couleurs de séries ont été vérifiées pour les principaux daltonismes, en thème
clair et sombre.

**Données relues avec méfiance.** Tout ce qui vient du stockage ou d'un fichier
passe par `src/domain/schema.ts`. Des données illisibles sont copiées à part,
jamais écrasées.
