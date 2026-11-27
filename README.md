# TD Multirésolution – Visualisation

Ouvrir `index.html` dans un navigateur. Aucun serveur, accès Internet ou paquet supplémentaire n'est nécessaire.

## Correspondance avec l'énoncé

| Question | Réalisation |
| --- | --- |
| 1. Une étape de décomposition | `Haar.decomposeStep`, tableau des paires |
| 2. Une étape de reconstruction | `Haar.reconstructStep`, colonnes m+d et m−d |
| 3. Décomposition totale | `Haar.decompose`, tableau de tous les niveaux |
| 4. Reconstruction totale | `Haar.reconstruct`, étapes du plus grossier au plus fin |
| 5. Mise à zéro des petits détails | Seuil interactif, moyenne globale conservée |
| 6. Erreur | RMSE et erreur maximale dans le signal reconstruit |
| 7. Histogramme | Valeurs absolues des détails, tous niveaux confondus |
| 8. Erreur en fonction du seuil | Courbe en escalier aux valeurs critiques des coefficients |
| 9. Données lisses ou irrégulières | Deux générateurs, saisie et lecture JSON/CSV/TXT |

## Convention et rangement

Pour une paire (a,b), m=(a+b)/2 et d=(a−b)/2. Le retour utilise a=m+d et b=m−d. On décompose récursivement les moyennes. Les coefficients sont rangés : moyenne globale, détails grossiers, puis détails de plus en plus fins.

Les coefficients suivent la convention non normalisée du cours. L'erreur est donc mesurée directement après reconstruction. Les calculs ne modifient pas le tableau d'origine.

## Vérification avec l'exemple du cours

Pour [9,7,3,5] :

- Première étape : moyennes [8,4], détails [1,−1].
- Deuxième étape : moyenne [6], détail [2].
- Coefficients : [6,2,1,−1].
- Reconstruction sans seuillage : [9,7,3,5].
- Seuil 1.5 : coefficients [6,2,0,0], reconstruction [8,8,4,4], RMSE=1.
- Seuil 2.1 : tous les détails sont supprimés, reconstruction [6,6,6,6], RMSE=√5.

La règle est stricte : |d| < T. Un coefficient exactement égal au seuil reste conservé. La courbe représente les limites avant et après chaque saut ; au seuil exact, le point orange montre la valeur calculée selon cette règle.

## Expériences

1. Choisir l'exemple du cours et cliquer sur Générer. Vérifier les tableaux avec les valeurs ci-dessus.
2. Choisir un signal lisse de 128 valeurs. Augmenter progressivement le seuil et examiner la courbe reconstruite.
3. Refaire avec le signal irrégulier, à taille identique. Comparer RMSE et nombre de détails non nuls pour un même seuil.
4. Augmenter le seuil au-delà du plus grand détail : seule la moyenne subsiste.
5. Importer éventuellement ses données et exporter tous les résultats JSON.

Les signaux lisses tendent à avoir de petits détails fins, tandis que le bruit et les discontinuités peuvent nécessiter davantage de coefficients. L'effet dépend aussi de l'échelle, de l'amplitude et de l'alignement des sauts avec les paires de Haar. Le seuillage donne un compromis entre fidélité et nombre de coefficients non nuls ; il ne constitue pas à lui seul un format de compression.

## Lecture et export

L'entrée accepte un tableau JSON de nombres ou une liste sans en-tête séparée par espaces, virgules ou points-virgules. Le séparateur décimal est le point. La taille doit être une puissance de 2 entre 2 et 4096. Les valeurs doivent être finies et de valeur absolue inférieure ou égale à 10^100. Aucun ajout ni retrait automatique n'est réalisé.

L'export contient les données, tous les niveaux, tous les coefficients, les reconstructions, les erreurs et la courbe erreur/seuil. Les tableaux à l'écran abrègent les longues listes ; l'export conserve toutes les valeurs. Seules les 16 premières paires sont affichées pour une décomposition en une étape.

## Tests

Avec Node.js installé : `node test.cjs`.

Les tests couvrent l'exemple du cours, les reconstructions sur plusieurs tailles, le seuillage strict, la conservation de la moyenne, la monotonie de l'erreur, les données constantes, les entrées invalides et la reproductibilité du bruit.

Références : `../cours/Cours2_Multiresolution_General.pdf` et `../cours/TD-Multiresolution-Visualisation.pdf`.

## Résultats mesurés (128 valeurs)

| Signal | Seuil | RMSE | Détails non nuls / 127 |
| --- | ---: | ---: | ---: |
| Lisse | 0 | 3.7186e-16 | 127 |
| Lisse | 0.01 | 0.0030394 | 99 |
| Lisse | 0.05 | 0.041965 | 31 |
| Lisse | 0.1 | 0.10863 | 13 |
| Lisse | 0.5 | 0.36591 | 1 |
| Lisse | 1 | 0.73824 | 0 |
| Irrégulier | 0 | 2.4566e-16 | 127 |
| Irrégulier | 0.01 | 0.0023154 | 124 |
| Irrégulier | 0.05 | 0.025759 | 107 |
| Irrégulier | 0.1 | 0.073170 | 92 |
| Irrégulier | 0.5 | 0.55110 | 15 |
| Irrégulier | 1 | 0.75905 | 6 |

Les valeurs complètes et les reconstructions sont dans `resultats-exemples.json`. À seuil 0.1, comparer la perte de détails et la RMSE des deux signaux : le signal irrégulier conserve davantage de détails. À seuil 0, les écarts résiduels proches de 10^-15 viennent de la précision des nombres flottants.
