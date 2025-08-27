# GAYA API Platform - Backend

Backend pour la plateforme de centralisation d'API basé sur NestJS, PostgreSQL et Prisma.

## Fonctionnalités

- **Authentification JWT** avec système de rôles et permissions RBAC
- **Gestion des API** avec import depuis URL ou upload de fichier Swagger/OpenAPI
- **Synchronisation automatique** des API depuis leurs sources
- **Système de versioning** pour les API
- **Collections d'API** publiques et privées
- **Notifications** en temps réel
- **Audit trail** complet des actions
- **Support multilingue** (français/anglais)
- **Documentation Swagger** automatique

## Architecture

- **NestJS** - Framework Node.js avec TypeScript
- **PostgreSQL** - Base de données relationnelle
- **Prisma** - ORM avec type safety
- **JWT** - Authentification stateless
- **Swagger** - Documentation API automatique
- **i18n** - Support multilingue

## Installation

1. **Installer les dépendances**
```bash
npm install
```

2. **Configurer la base de données**
```bash
# Copier le fichier d'environnement
cp .env.example .env

# Modifier les variables dans .env
# DATABASE_URL="postgresql://ursa_admin:Ursa2011.@localhost:5432/gaya?schema=public"
```

3. **Initialiser la base de données**
```bash
# Générer le client Prisma
npx prisma generate

# Créer et appliquer les migrations
npx prisma migrate dev --name init

# Peupler la base avec les données initiales
npx prisma db seed
```

## Utilisation

### Développement
```bash
npm run start:dev
```

### Production
```bash
npm run build
npm run start:prod
```

### Tests
```bash
npm run test
npm run test:watch
npm run test:cov
```

## Configuration

### Variables d'environnement (.env)

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/database?schema=public"

# JWT
JWT_SECRET="your-secret-key"
JWT_EXPIRATION="7d"

# App
PORT=3000
NODE_ENV=development

# Swagger
SWAGGER_TITLE="GAYA API Platform"
SWAGGER_DESCRIPTION="Plateforme de centralisation d'API"
SWAGGER_VERSION="1.0"
SWAGGER_PATH="api-docs"

# i18n
DEFAULT_LANGUAGE="fr"
FALLBACK_LANGUAGE="en"
```

## API Documentation

Une fois l'application démarrée, la documentation Swagger est accessible à :
- http://localhost:3000/api-docs

## Rôles et Permissions

### Rôles par défaut

1. **Super Admin** - Accès complet au système
2. **Admin** - Gestion des utilisateurs et des API
3. **API Manager** - Gestion des API uniquement
4. **Contributor** - Création et gestion de ses propres API
5. **Viewer** - Accès en lecture seule

### Compte administrateur par défaut

- **Email**: admin@gaya.local
- **Mot de passe**: admin123

> ⚠️ **Important**: Changer le mot de passe par défaut en production !

## Structure du projet

```
src/
├── common/           # Utilitaires partagés
│   ├── constants/    # Constantes (rôles, permissions)
│   ├── decorators/   # Décorateurs personnalisés
│   ├── guards/       # Guards d'authentification/autorisation
│   └── ...
├── config/           # Configuration de l'app
├── i18n/             # Fichiers de traduction
│   ├── en/          # Anglais
│   └── fr/          # Français
├── modules/          # Modules fonctionnels
│   ├── auth/        # Authentification
│   ├── users/       # Gestion des utilisateurs
│   ├── apis/        # Gestion des API
│   ├── roles/       # Gestion des rôles
│   └── ...
├── prisma/          # Configuration Prisma
│   ├── schema.prisma
│   └── seed.ts
├── app.module.ts    # Module racine
└── main.ts          # Point d'entrée
```

## Prisma

### Commandes utiles

```bash
# Générer le client Prisma
npx prisma generate

# Créer une migration
npx prisma migrate dev --name nom_migration

# Appliquer les migrations en production
npx prisma migrate deploy

# Interface graphique
npx prisma studio

# Réinitialiser la base
npx prisma migrate reset

# Peupler la base
npx prisma db seed
```

### Schema

Le schema Prisma définit :
- **Users** - Utilisateurs avec profils
- **Roles/Permissions** - Système RBAC complet
- **APIs** - Gestion des API avec versioning
- **Collections** - Regroupements d'API
- **Activities** - Audit trail des actions
- **Notifications** - Système de notifications

## Support multilingue

L'API supporte le français et l'anglais :

- **Headers HTTP** : `Accept-Language: fr` ou `Accept-Language: en`
- **Query parameter** : `?lang=fr` ou `?lang=en`
- **Langue par défaut** : Français (configurable)

## Sécurité

- **JWT** avec expiration configurable
- **Hachage bcrypt** des mots de passe
- **RBAC** granulaire avec scopes
- **Rate limiting** configurable
- **Validation** complète des entrées
- **Audit trail** de toutes les actions

## Synchronisation des API

- **Polling automatique** configurable
- **Détection de changements** via comparaison Swagger
- **Versioning automatique** des API
- **Gestion des erreurs** avec retry et backoff
- **Logs de synchronisation** détaillés

## Développement

### Ajouter un nouveau module

1. Créer le module avec NestJS CLI :
```bash
nest generate module nom-module
nest generate service nom-module
nest generate controller nom-module
```

2. Ajouter les DTOs et interfaces nécessaires
3. Configurer les permissions dans les constantes
4. Ajouter les routes dans le controller avec les guards appropriés

### Tests

Les tests sont organisés par module :
- Tests unitaires avec Jest
- Tests d'intégration avec Supertest
- Coverage configuré

```bash
npm run test
npm run test:e2e
npm run test:cov
```

## Déploiement

### Docker (recommandé)

Un Dockerfile sera fourni pour faciliter le déploiement.

### VPS Manuel

1. Installer Node.js 18+, PostgreSQL 12+
2. Cloner le repository
3. Configurer les variables d'environnement
4. Installer les dépendances et construire
5. Configurer un process manager (PM2)
6. Configurer un reverse proxy (Nginx)

## Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/nom-feature`)
3. Commit les changements (`git commit -am 'Add feature'`)
4. Push vers la branche (`git push origin feature/nom-feature`)
5. Créer une Pull Request

## License

Ce projet est privé et propriétaire.