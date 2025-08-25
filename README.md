# Linkit – Shopify App avec intégration Instagram

Ce projet est une application Shopify (Remix + Polaris) permettant aux marchands de connecter leur compte Instagram Business, d’afficher leurs médias Instagram dans l’admin Shopify, et de gérer la connexion/déconnexion de leur compte Instagram.

## Fonctionnalités principales

- Authentification Instagram OAuth (Business)
- Affichage de la connexion/déconnexion Instagram dans l’admin Shopify
- Galerie des médias Instagram (images, vidéos)
- Proxy backend sécurisé pour servir les images Instagram (évite les problèmes CORS et d’expiration de token)
- Utilisation de Shopify Polaris pour l’UI et App Bridge pour la navigation
- Compatible SSR/CSR (Remix)

## Démarrage rapide

### Prérequis

- Node.js 18+
- Yarn ou npm
- Compte Shopify Partner + boutique de test
- Un compte Instagram Business

### Installation

1. Clone le repo et installe les dépendances :

   ```bash
   git clone <repo-url>
   cd linkit
   npm install
   # ou
   yarn install
   ```

2. Configure les variables d’environnement (API keys, secrets, etc.) dans un fichier `.env` si besoin.

3. Lance le backend local :

   ```bash
   npm run dev
   # ou
   yarn dev
   ```

4. (Optionnel) Expose le backend avec Cloudflare Tunnel pour les tests Shopify :

   ```bash
   cloudflared tunnel --url http://localhost:4000
   # Utilise l’URL fournie dans le front (setApiBaseUrl)
   ```

5. Ouvre l’URL Shopify App dans l’admin Shopify pour tester l’intégration.

## Points techniques

- **Remix** pour le SSR/CSR et la gestion des routes.
- **Shopify Polaris** pour l’UI admin.
- **App Bridge** pour la navigation et l’intégration Shopify.
- **Express** pour le backend (API Instagram, proxy images).
- **Prisma** pour la base de données (SQLite).
- **Cloudflare Tunnel** pour exposer le backend local à Shopify.

## Déploiement

- Déploiement possible sur Render, Vercel, Railway, etc.
- Adapter les variables d’environnement et l’URL du backend selon l’environnement de prod.

## Développement

- Toutes les routes Remix sont dans `app/routes/`
- Le code principal d’intégration Instagram est dans `app/routes/app._index.jsx`
- Le backend Express gère l’auth, la récupération des médias et le proxy d’images.

## Aide & Support

- Ce projet utilise l’API [instaApi](https://github.com/Achrefffff/instaApi) pour la gestion de l’authentification, la récupération des médias et le proxy d’images Instagram. Consulte le dépôt pour la documentation, la configuration et le support technique spécifique à cette API.

---

© 2025 – Projet Linkit. Pour usage éducatif ou personnel.
