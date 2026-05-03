# Documentation du projet Kim-Shoes

## Table des matières

1. [Présentation du projet](#1-présentation-du-projet)
2. [Architecture technique](#2-architecture-technique)
3. [Fonctionnalités](#3-fonctionnalités)
4. [Structure du projet](#4-structure-du-projet)
5. [Base de données](#5-base-de-données)
6. [Rôles et permissions](#6-rôles-et-permissions)
7. [Installation et configuration](#7-installation-et-configuration)
8. [Utilisation](#8-utilisation)
9. [Routes et URLs](#9-routes-et-urls)

---

## 1. Présentation du projet

**Kim-Shoes** est une boutique en ligne de chaussures développée avec **Symfony 7** et **PHP 8.2**. Le projet permet aux clients de parcourir un catalogue de produits, d'ajouter des articles au panier, de passer des commandes et aux administrateurs de gérer l'ensemble du contenu (catégories, produits, commandes).

Le projet a été conçu dans le cadre de travaux pratiques (TP) Symfony, couvrant les fonctionnalités essentielles d'une e-boutique : authentification, gestion de catalogue, panier, commandes, facturation et recherche.

---

## 2. Architecture technique

### Stack technique

| Composant | Technologie |
|-----------|-------------|
| Framework | Symfony 7.3 |
| Langage | PHP 8.2+ |
| Base de données | MySQL / MariaDB |
| ORM | Doctrine |
| Frontend | Twig, Bootstrap 5 |
| Pagination | KnpPaginatorBundle |
| Assets | Symfony Asset Mapper |

### Architecture MVC

```
src/
├── Controller/     # Contrôleurs (logique HTTP)
├── Entity/         # Entités Doctrine (modèle de données)
├── Repository/     # Repositories (accès aux données)
├── Form/           # Formulaires Symfony
├── Service/        # Services métier (ex: CartService)
├── Twig/           # Extensions Twig (ex: catégories globales)
└── Command/        # Commandes console (ex: création admin)

templates/          # Vues Twig
public/             # Assets publics (CSS, JS, images)
config/             # Configuration
migrations/         # Migrations Doctrine
```

---

## 3. Fonctionnalités

### Côté client (visiteurs et utilisateurs connectés)

- **Catalogue produits** : Affichage paginé des chaussures (12 par page)
- **Filtrage par catégorie** : Navigation par catégories (Femme, Homme) et sous-catégories (Chaussures plates, Sandales, etc.)
- **Fiche produit** : Détails, prix, stock, description
- **Moteur de recherche** : Recherche par nom de produit
- **Panier** : Ajout, modification de quantité, suppression d'articles
- **Commande** : Récapitulatif, frais de port (gratuits à partir de 100 €), total à payer
- **Inscription / Connexion** : Création de compte et authentification

### Côté administrateur (ROLE_ADMIN)

- **Gestion des catégories** : Créer, modifier, supprimer
- **Gestion des sous-catégories** : CRUD complet
- **Gestion des produits** : CRUD, upload d'images, gestion du stock
- **Historique des stocks** : Suivi des ajouts de stock par produit
- **Gestion des commandes** : Liste, détail, mise à jour du statut
- **Facture PDF** : Téléchargement de la facture d'une commande
- **Gestion des utilisateurs** : Liste, attribution du rôle éditeur

### Côté éditeur (ROLE_EDITOR)

- **Gestion des produits** : Ajout, modification, suppression, gestion du stock

---

## 4. Structure du projet

```
Kim-shoesPF/
├── config/                 # Configuration Symfony
├── migrations/              # Migrations Doctrine
├── public/                  # Point d'entrée web
│   ├── index.php
│   └── uploads/
│       └── images/         # Images des produits
├── src/
│   ├── Command/            # CreateAdminUserCommand
│   ├── Controller/          # Tous les contrôleurs
│   ├── Entity/              # Category, Product, User, Order, etc.
│   ├── Form/                # Formulaires
│   ├── Repository/          # Repositories Doctrine
│   ├── Service/             # CartService
│   └── Twig/                # AppExtension (catégories globales)
├── templates/               # Vues Twig
│   ├── base.html.twig
│   ├── home/                # Page d'accueil, fiche produit, filtres
│   ├── cart/                # Panier
│   ├── checkout/            # Récapitulatif commande
│   ├── order/               # Détail commande, facture
│   ├── product/             # CRUD produits
│   ├── category/            # CRUD catégories
│   ├── sub_category/        # CRUD sous-catégories
│   ├── security/            # Connexion
│   ├── registration/        # Inscription
│   └── layouts/             # Nav, pagination, flash messages
├── 4 - Symfony/             # Documentation TP et données
│   ├── BDD/                 # Fichiers SQL (category, product, etc.)
│   └── images.zip           # Archive des images produits
├── .env                     # Variables d'environnement
├── composer.json
└── DOCUMENTATION.md         # Ce fichier
```

---

## 5. Base de données

### Schéma des entités

```
┌─────────────┐       ┌──────────────────┐       ┌─────────────────────┐
│  Category   │──1:N──│   SubCategory    │──N:M──│      Product        │
│  (id, name) │       │ (id, name,       │       │ (id, name, price,   │
└─────────────┘       │  category_id)    │       │  image, stock, ...) │
                      └──────────────────┘       └──────────┬──────────┘
                                                            │
                      ┌──────────────────┐                  │
                      │      User        │                  │
                      │ (id, email,      │                  │
                      │  password,       │                  │
                      │  roles, ...)     │                  │
                      └────────┬─────────┘                  │
                               │                             │
                               │ 1:N                         │
                               ▼                             │
                      ┌──────────────────┐       ┌───────────▼──────────┐
                      │      Order       │──1:N──│     OrderItem        │
                      │ (id, user_id,    │       │ (product_id, qty,    │
                      │  status, total,  │       │  unit_price)         │
                      │  shipping_cost)  │       └──────────────────────┘
                      └──────────────────┘

                      ┌─────────────────────┐
                      │  AddProductHistory   │
                      │ (product_id, qte,    │
                      │  created_at)         │
                      └─────────────────────┘
```

### Tables principales

| Table | Description |
|-------|-------------|
| `user` | Utilisateurs (email, mot de passe hashé, rôles, prénom, nom) |
| `category` | Catégories principales (Femme, Homme) |
| `sub_category` | Sous-catégories (Chaussures plates, Sandales, etc.) |
| `product` | Produits (nom, description, prix, image, stock) |
| `product_sub_category` | Table de liaison produit ↔ sous-catégorie (N:M) |
| `order` | Commandes (utilisateur, statut, sous-total, frais de port, total) |
| `order_item` | Lignes de commande (produit, quantité, prix unitaire) |
| `add_product_history` | Historique des ajouts de stock |

### Statuts des commandes

- `pending` : En attente
- `paid` : Payée
- `shipped` : Expédiée
- `delivered` : Livrée
- `cancelled` : Annulée

---

## 6. Rôles et permissions

| Rôle | Accès |
|------|-------|
| **ROLE_USER** | Tous les utilisateurs connectés. Panier, commande, profil. |
| **ROLE_EDITOR** | Gestion des produits (`/editor/product/*`). |
| **ROLE_ADMIN** | Accès complet : catégories, sous-catégories, produits, commandes, utilisateurs (`/admin/*`). |

### Créer un utilisateur administrateur

Exécuter la commande :

```bash
php bin/console app:create-admin
```

Cela crée un admin avec les identifiants suivants :
- **Email :** `admin@kimshop.com`
- **Mot de passe :** `Admin123!`

> Si cet email existe déjà, la commande met à jour le mot de passe et les rôles.

---

## 7. Installation et configuration

### Prérequis

- PHP 8.2+
- Composer
- MySQL 8.0+ ou MariaDB 10.4+
- Extensions PHP : `ctype`, `iconv`, `json`, `mbstring`, `pdo_mysql`, `xml`, `zip`

### Étapes d'installation

1. **Cloner / accéder au projet**
   ```bash
   cd Kim-shoesPF
   ```

2. **Installer les dépendances**
   ```bash
   composer install
   ```

3. **Configurer la base de données** (fichier `.env`)
   ```env
   DATABASE_URL="mysql://user:password@127.0.0.1:3306/my_shop_dev?serverVersion=8.0"
   ```

4. **Créer la base et exécuter les migrations**
   ```bash
   php bin/console doctrine:database:create
   php bin/console doctrine:migrations:migrate --no-interaction
   ```

5. **Importer les données de démo** (recommandé)
   ```bash
   php bin/console app:import-demo-data
   ```
   Pour inclure les images produits :
   ```bash
   php bin/console app:import-demo-data --with-images
   ```

6. **Extraire les images** (si non fait via la commande ci-dessus)
   ```bash
   mkdir -p public/uploads/images
   unzip "4 - Symfony/images.zip" -d public/uploads/images/
   mv public/uploads/images/images/* public/uploads/images/
   rmdir public/uploads/images/images 2>/dev/null || true
   ```

7. **Créer un administrateur**
   ```bash
   php bin/console app:create-admin
   ```

8. **Lancer le serveur**
   ```bash
   symfony server:start
   # ou
   php -S localhost:8000 -t public
   ```

9. **Accéder à l'application**
   - Site : http://localhost:8000
   - Connexion admin : http://localhost:8000/login

---

## 8. Utilisation

### Parcours client

1. **Navigation** : Accueil → Catégories (menu) → Sous-catégorie → Liste des produits
2. **Recherche** : Saisir un terme dans la barre de recherche
3. **Produit** : Cliquer sur un produit → Fiche détaillée → « Ajouter au panier »
4. **Panier** : Menu « Panier » → Modifier quantités → « Passer la commande »
5. **Commande** : Récapitulatif (sous-total, frais de port, total) → « Confirmer la commande »
6. **Confirmation** : Redirection vers la page de détail de la commande

### Parcours administrateur

1. **Connexion** : Se connecter avec un compte `ROLE_ADMIN`
2. **Menu Admin** : Catégories, Sous-catégories, Gestion des produits, Gestion des commandes
3. **Commandes** : Liste → Détail → Changer le statut → Télécharger la facture PDF
4. **Utilisateurs** : `/admin/user` → Attribuer le rôle éditeur à un utilisateur

### Frais de port

- **Gratuits** : commande ≥ 100 €
- **Payants** : 5,90 € si commande < 100 €

---

## 9. Routes et URLs

### Pages publiques

| Route | URL | Description |
|-------|-----|-------------|
| `app_home` | `/` | Page d'accueil (catalogue) |
| `app_home_product_show` | `/home/product/{id}/show` | Fiche produit |
| `app_home_product_filter` | `/home/product/subcategory/{id}/filter` | Produits par sous-catégorie |
| `app_home_search` | `/search?q=` | Recherche |
| `app_login` | `/login` | Connexion |
| `app_register` | `/register` | Inscription |
| `app_logout` | `/logout` | Déconnexion |

### Panier et commande

| Route | URL | Description |
|-------|-----|-------------|
| `app_cart` | `/cart` | Voir le panier |
| `app_cart_add` | `/cart/add/{id}` | Ajouter au panier |
| `app_cart_update` | `/cart/update/{id}` | Modifier la quantité |
| `app_cart_remove` | `/cart/remove/{id}` | Retirer du panier |
| `app_cart_clear` | `/cart/clear` | Vider le panier |
| `app_checkout` | `/checkout` | Récapitulatif et confirmation |
| `app_order_show` | `/order/{id}` | Détail de sa commande |

### Administration (ROLE_ADMIN)

| Route | URL | Description |
|-------|-----|-------------|
| `app_category` | `/admin/category` | Gestion des catégories |
| `app_sub_category_index` | `/admin/sub/category` | Gestion des sous-catégories |
| `app_product_index` | `/editor/product` | Gestion des produits |
| `app_order_index` | `/admin/order` | Liste des commandes |
| `app_order_admin_show` | `/admin/order/{id}` | Détail commande (admin) |
| `app_order_invoice` | `/admin/order/{id}/invoice` | Facture PDF |
| `app_user` | `/admin/user` | Gestion des utilisateurs |

---

## Annexes

### Fichiers de configuration importants

- `config/packages/security.yaml` : Authentification et autorisations
- `config/packages/doctrine.yaml` : Connexion base de données
- `config/services.yaml` : Paramètre `image_dir` pour l'upload
- `.env` : `DATABASE_URL`, `APP_SECRET`, `MAILER_DSN`

### Gestion des images

- **Upload** : Les images des produits sont stockées dans `public/uploads/images/`
- **Nommage** : Généré par Slugger (nom-original-uniqid.ext)
- **Placeholder** : Pour les produits sans image, le template utilise `no_available_500x350.png` (à créer si nécessaire)

---

*Documentation générée pour le projet Kim-Shoes - Symfony 7*
