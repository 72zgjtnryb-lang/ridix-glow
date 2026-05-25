# 🌿 Ridix Élixir — Système d'Affiliation

Plateforme d'affiliation luxe pour la marque de parfums **Ridix Élixir**.  
Gagnez **500 FCFA** par vente validée avec votre code affilié.

---

## 🗂 Structure du Projet

```
ridix-elixir/
├── frontend/          # React + TailwindCSS
│   ├── public/
│   └── src/
│       ├── context/   # AuthContext (état global + API)
│       ├── pages/     # HomePage, Register, Login, Dashboard, Admin
│       └── index.css  # Styles luxe (noir/blanc/or)
├── backend/           # Node.js + Express
│   ├── config/        # Connexion MySQL
│   ├── middleware/     # JWT auth
│   ├── routes/        # auth.js, users.js, admin.js
│   └── server.js
└── database/
    └── schema.sql     # Toutes les tables SQL
```

---

## ⚙️ Prérequis

- **Node.js** v18+
- **MySQL** 8+ (ou MariaDB 10.6+)
- **npm** ou **yarn**

---

## 🚀 Installation & Lancement

### 1. Base de données

```bash
# Connectez-vous à MySQL
mysql -u root -p

# Exécutez le schéma
source /chemin/vers/ridix-elixir/database/schema.sql
```

### 2. Backend

```bash
cd backend

# Installer les dépendances
npm install

# Copier et configurer l'environnement
cp .env.example .env
# → Éditez .env avec vos paramètres MySQL

# Démarrer le serveur
npm run dev       # mode développement (nodemon)
# ou
npm start         # mode production
```

Le backend démarre sur **http://localhost:5000**

### 3. Frontend

```bash
cd frontend

# Installer les dépendances
npm install

# Démarrer l'application React
npm start
```

Le frontend démarre sur **http://localhost:3000**

---

## 🔐 Identifiants Admin par Défaut

| Champ | Valeur |
|-------|--------|
| Username | `admin` |
| Password | `Admin@Ridix2024` |

> ⚠️ **Changez ces identifiants en production !**  
> Modifiez `ADMIN_PASSWORD` dans le fichier `.env` avant le premier démarrage.

---

## 🌐 Routes de l'Application

| URL | Description |
|-----|-------------|
| `/` | Page d'accueil |
| `/register` | Inscription affilié |
| `/login` | Connexion affilié |
| `/dashboard` | Tableau de bord affilié |
| `/admin/login` | Connexion admin |
| `/admin` | Panel d'administration |
| `/ref/:CODE` | Redirection lien affilié |

---

## 📡 API Endpoints

### Authentification
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/register` | Inscription affilié |
| POST | `/api/auth/login` | Connexion affilié |
| POST | `/api/auth/admin/login` | Connexion admin |

### Affilié (JWT requis)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/users/me` | Profil de l'affilié |
| GET | `/api/users/sales` | Ses ventes |
| GET | `/api/users/commissions` | Ses commissions |
| GET | `/api/users/stats` | Statistiques résumées |

### Admin (JWT admin requis)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/admin/dashboard` | Stats globales |
| GET | `/api/admin/affiliates` | Liste affiliés (+ recherche) |
| DELETE | `/api/admin/affiliates/:id` | Supprimer affilié |
| PATCH | `/api/admin/affiliates/:id/status` | Activer/Suspendre |
| PATCH | `/api/admin/affiliates/:id/gains` | Modifier gains |
| GET | `/api/admin/sales` | Toutes les ventes |
| POST | `/api/admin/sales` | Créer une vente |
| PATCH | `/api/admin/sales/:id/status` | Valider/Refuser vente |

---

## 🗄️ Structure des Tables SQL

### `users` — Affiliés
| Colonne | Type | Description |
|---------|------|-------------|
| id | INT AUTO_INCREMENT | Identifiant unique |
| nom, prenom | VARCHAR | Identité |
| whatsapp | VARCHAR UNIQUE | Numéro (login) |
| methode_paiement | ENUM | Amanata ou MyNita |
| numero_paiement | VARCHAR | Numéro de compte |
| password_hash | VARCHAR | Mot de passe hashé (bcrypt) |
| code_affilie | VARCHAR UNIQUE | Code ex: RIDIX4721 |
| lien_affilie | VARCHAR | https://ridixelixir.com/ref/... |
| total_ventes | INT | Compteur de ventes validées |
| gains_totaux | DECIMAL | Total gagné (FCFA) |
| solde_disponible | DECIMAL | Solde actuel (FCFA) |
| statut | ENUM | actif / suspendu |

### `sales` — Ventes
| Colonne | Type | Description |
|---------|------|-------------|
| id | INT | Identifiant vente |
| nom_client | VARCHAR | Nom de l'acheteur |
| produit | VARCHAR | Produit acheté |
| montant | DECIMAL | Montant vente |
| code_affilie | VARCHAR | Code utilisé |
| user_id | FK → users | Affilié concerné |
| statut | ENUM | en_attente / valide / refuse |
| commission | DECIMAL | Montant commission (défaut 500) |

### `commissions`
Enregistrement de chaque commission versée (liée à une vente et un affilié).

### `admins`
Comptes administrateurs avec rôles (`admin`, `super_admin`).

---

## 🔒 Sécurité

- **Mots de passe** hashés avec bcrypt (salt rounds: 12)
- **JWT** avec expiration configurable (défaut: 7 jours)
- **Rate limiting** : 100 req/15min global, 10 req/15min sur auth
- **Validation** des formulaires côté serveur (express-validator)
- **CORS** configuré pour le domaine frontend uniquement
- **Transactions SQL** pour les opérations de commission

---

## 🌐 Déploiement en Production

### Variables d'environnement à changer

```env
NODE_ENV=production
JWT_SECRET=votre_secret_tres_long_et_aleatoire
DB_PASSWORD=mot_de_passe_securise
ADMIN_PASSWORD=nouveau_mot_de_passe_admin
FRONTEND_URL=https://votre-domaine.com
SITE_URL=https://votre-domaine.com
```

### Hébergement recommandé
- **Backend** : Railway, Render, VPS (Ubuntu + PM2)
- **Frontend** : Vercel, Netlify (build: `npm run build`)
- **Base de données** : PlanetScale, Railway MySQL, ou VPS MySQL

### Build frontend

```bash
cd frontend
npm run build
# → Dossier build/ prêt à déployer sur Vercel/Netlify
```

---

## 💡 Fonctionnalités

- ✅ Inscription affilié avec génération de code unique
- ✅ Tableau de bord affilié (ventes, gains, solde)
- ✅ Partage WhatsApp direct
- ✅ Panel admin complet (valider/refuser ventes)
- ✅ Commission automatique (+500 FCFA) à chaque validation
- ✅ Système de recherche affiliés
- ✅ Dark mode par défaut
- ✅ Animations fluides
- ✅ Design luxe noir/blanc/or
- ✅ Responsive mobile/desktop

---

*Ridix Élixir © 2024 — Tous droits réservés*
