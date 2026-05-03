# France Mobilier — Guide pour l’oral (BTS SIO)

Ce document t’aide à **expliquer le projet simplement** à l’oral. Tu peux t’en servir comme **plan** : une section ≈ une idée à dire.

---

## 1. En une phrase (accroche)

> « C’est un **site vitrine en PHP** pour une enseigne de meubles : l’utilisateur peut **filtrer les produits** par **catégorie** et/ou par **gamme**, et voir les **magasins** sur la page d’accueil. Le code est organisé en **MVC** : Modèle, Vue, Contrôleur. »

---

## 2. Contexte technique (à dire en 30 secondes)

| Élément | À dire simplement |
|--------|-------------------|
| **Langage** | PHP côté serveur |
| **Données** | Base MySQL (`francemobilier`) : produits, catégories, gammes, magasins |
| **Affichage** | Pages HTML avec **Bootstrap** (mise en page, tableau, menu) |
| **Connexion BDD** | Extension **mysqli** (connexion dans `m_generique.php`) |
| **Où ça tourne** | En local avec **XAMPP** (Apache + MySQL) |

Tu n’as pas besoin de tout lister : garde **PHP + MySQL + MVC + Bootstrap**.

---

## 3. MVC expliqué simplement

**L’idée :** ne pas tout mélanger. On sépare **trois rôles** :

1. **Modèle** → tout ce qui touche à la **base de données** (requêtes SQL, lecture des tables). Chez nous : dossier `modeles/` (fichiers `m_*.php`).
2. **Vue** → tout ce que **voit l’utilisateur** : HTML, formulaires, tableaux. Chez nous : dossier `vues/` (fichiers `v_*.php`).
3. **Contrôleur** → le **chef d’orchestre** : il récupère ce qu’il faut dans les modèles et envoie les bonnes infos à la bonne vue. Chez nous : dossier `controleurs/`.

**Phrase oral :**  
> « Le **contrôleur** appelle le **modèle** pour avoir les données, puis charge la **vue** pour afficher la page. Comme ça, si je change le design, je ne casse pas les requêtes SQL, et inversement. »

**Le dossier `metiers/`** : ce sont des **classes d’objets** (Produit, Catégorie, Gamme…). Le modèle lit une ligne en base et crée un **objet** avec des méthodes du type `GetLibelle()`. La vue utilise ces objets sans connaître les noms exacts des colonnes SQL.

---

## 4. Schéma du flux (à dessiner au tableau ou à décrire)

```
Utilisateur (navigateur)
        │
        ▼
   index.php          ← point d’entrée : on regarde quelle "page" est demandée
        │
        ▼
   Contrôleur         ← décide quoi faire (accueil ou liste de produits)
        │
        ├──────────► Modèle ──► MySQL (données)
        │
        └──────────► Vue ──► HTML envoyé au navigateur
```

**Phrase oral :**  
> « Tout passe par **`index.php`**. Ensuite le **contrôleur** interroge le **modèle**, qui parle à **MySQL**, et enfin on affiche une **vue**. »

---

## 5. Le rôle de `index.php` (très court)

C’est le **petit routeur** du site : il lit le paramètre `page` dans l’URL (par exemple `accueil` ou `listePdt`).

- **`accueil`** → on affiche la page d’accueil (magasins, carrousel…).
- **`listePdt`** → on affiche la liste des produits, avec les filtres **catégorie** et **gamme** passés en GET.

**Phrase oral :**  
> « **`index.php`**, c’est le fichier qu’on ouvre en premier : il choisit quelle **action** du contrôleur exécuter selon la page demandée. »

---

## 6. Exemple concret : rechercher des produits

À dire dans l’ordre :

1. L’utilisateur choisit une **catégorie** et/ou une **gamme** dans le menu (`v_menu.php`) et clique sur **Rechercher**.
2. Le formulaire envoie une requête vers `index.php` avec `page=listePdt` et les identifiants choisis.
3. Le **contrôleur** `c_consulterProduits` appelle le **modèle** `m_produit` pour récupérer la liste filtrée.
4. Le modèle exécute un **`SELECT`** sur la table `produit` selon les filtres.
5. Le contrôleur passe les résultats à la **vue** `v_listePdt.php`, qui affiche le tableau (référence, photo, désignation, prix).

**Phrase oral :**  
> « Le formulaire du menu envoie les paramètres en **GET**. Le contrôleur demande au modèle la **liste des produits**, et la vue fait une **boucle** pour afficher chaque ligne dans un tableau Bootstrap. »

---

## 7. Les dossiers du projet (mémo rapide)

| Dossier | Rôle (une phrase) |
|---------|-------------------|
| `controleurs/` | Qui fait quoi : accueil, liste produits, remplir le menu |
| `modeles/` | Connexion BDD + requêtes (`m_produit`, `m_categorie`, `m_gamme`…) |
| `metiers/` | Objets métier : `Produit`, `Catégorie`, `Gamme`, `Magasin` |
| `vues/` | Pages affichées : entête, menu, accueil, liste produits, pied de page |
| `BDD MySql/` | Scripts SQL pour créer la base et importer les données |
| `photos/` | Images des produits (le nom du fichier est en base) |

---

## 8. Base de données (à dire brièvement)

- La base s’appelle **`francemobilier`** (comme dans `m_generique.php`).
- Tables principales : **`categorie`**, **`gamme`**, **`produit`** (avec `pro_categorie` et `pro_gamme`), **`magasin`**.
- Les fichiers **`creerTables.sql`** et **`donneesFranceMobilier.sql`** permettent de recréer la base sur une autre machine.

---

## 9. Ce que tu peux dire si on te pose des questions

**Pourquoi MVC ?**  
> « Pour **séparer** la logique métier et l’affichage, ce qui rend le code plus **clair** et plus **facile à modifier**. »

**Où est la connexion à la base ?**  
> « Dans **`m_generique.php`**, en **mysqli**. Les autres modèles **héritent** de cette classe pour ouvrir et fermer la connexion. »

**Comment on filtre les produits ?**  
> « Dans **`m_produit`**, la méthode **`GetListe`** construit la requête SQL selon que l’utilisateur a choisi une catégorie, une gamme, les deux, ou aucun filtre. »

---

## 10. Checklist avant une démo

1. XAMPP : **Apache** et **MySQL** démarrés  
2. Base importée (`creerTables` puis `donnees`)  
3. URL du type : `http://localhost/.../SiteFranceMobilier/index.php`  
4. Tester : accueil → recherche par catégorie → recherche par gamme  

---

## 11. Phrases de conclusion possibles

> « En résumé, c’est une application **web dynamique** : les pages ne sont pas figées, elles sont **générées** à partir de la base grâce au **modèle**, et l’interface est dans les **vues**, le tout coordonné par les **contrôleurs**. »

---

*Document pensé pour un oral BTS SIO — France Mobilier, architecture MVC en PHP.*
