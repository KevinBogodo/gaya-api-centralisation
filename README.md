# GAYA API Platform - Backend

**GAYA** (Gateway for API centralization and management) is a comprehensive API management platform built with NestJS, PostgreSQL, and Prisma. It provides a centralized hub for discovering, managing, and monitoring APIs across your organization.

## 🚀 Features

- **🔐 Advanced Authentication** - JWT-based auth with refresh tokens and RBAC system
- **📊 API Management** - Import APIs from URL or upload Swagger/OpenAPI files
- **🔄 Auto-Synchronization** - Automatic API updates from source endpoints
- **📦 API Versioning** - Complete version control for API specifications
- **📚 Collections** - Organize APIs into public and private collections
- **🔔 Real-time Notifications** - Stay updated on API changes and events
- **📈 Activity Tracking** - Complete audit trail of all system actions
- **🌐 Multi-language Support** - French and English internationalization
- **📖 Auto Documentation** - Swagger/OpenAPI documentation generation
- **🛡️ Security Levels** - 5-tier security classification (PUBLIC, INTERNAL, RESTRICTED, CONFIDENTIAL, SECRET)

## 🏗️ Architecture

- **NestJS** - Scalable Node.js framework with TypeScript
- **PostgreSQL** - Robust relational database
- **Prisma** - Type-safe database ORM with migrations
- **JWT + Refresh Tokens** - Secure stateless authentication
- **Swagger/OpenAPI** - Automated API documentation
- **nestjs-i18n** - Internationalization support
- **Cron Jobs** - Automated cleanup and synchronization tasks

## 🛠️ Installation

### Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn

### Quick Start

1. **Clone and install dependencies**
```bash
git clone <repository-url>
cd gaya-backend
npm install
```

2. **Database setup**
```bash
# Copy environment file
cp .env.example .env

# Configure your database connection in .env
# DATABASE_URL="postgresql://ursa_admin:Ursa2011.@localhost:5432/gaya?schema=public"
```

3. **Database initialization**
```bash
# Generate Prisma client
npx prisma generate

# Apply database migrations
npx prisma db push

# Seed initial data (roles, permissions, admin user)
npx prisma db seed
```

4. **Start the application**
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## 🔧 Configuration

### Environment Variables (.env)

```bash
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/database?schema=public"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRATION="1h"  # Access token expiration (short-lived)

# Application Settings
PORT=3000
NODE_ENV=development

# Swagger Documentation
SWAGGER_TITLE="GAYA API Platform"
SWAGGER_DESCRIPTION="Centralized API Management Platform"
SWAGGER_VERSION="1.0"
SWAGGER_PATH="api-docs"

# Internationalization
DEFAULT_LANGUAGE="fr"
FALLBACK_LANGUAGE="en"
```

## 📚 API Documentation

Once the application is running, access the interactive API documentation at:
- **Swagger UI**: http://localhost:3000/api-docs

## 🔐 Authentication & Authorization

### JWT + Refresh Token System

GAYA implements a secure authentication system with:

- **Access Tokens**: Short-lived (1 hour) for API requests
- **Refresh Tokens**: Long-lived (7 days) for token renewal
- **Token Rotation**: New refresh token issued on each use
- **Automatic Cleanup**: Expired tokens removed via cron jobs

#### Authentication Endpoints

```bash
# Login and get tokens
POST /auth/login
{
  "email": "admin@gaya.local",
  "password": "admin123"
}

# Refresh access token
POST /auth/refresh
{
  "refresh_token": "your-refresh-token"
}

# Logout and revoke token
POST /auth/logout
{
  "refresh_token": "your-refresh-token"
}

# Revoke all user tokens
POST /auth/revoke-all

# Get active user tokens
GET /auth/tokens
```

### Role-Based Access Control (RBAC)

#### Default Roles

1. **Super Admin** - Complete system access and management
2. **Admin** - User and API management (excluding system settings)
3. **API Manager** - API management and synchronization
4. **Contributor** - Create and manage own APIs
5. **Viewer** - Read-only access to public APIs

#### Security Levels

APIs are classified into 5 security tiers:
- **PUBLIC** - Accessible to everyone
- **INTERNAL** - Company-wide access
- **RESTRICTED** - Limited team access
- **CONFIDENTIAL** - Sensitive data access
- **SECRET** - Highest security clearance

### Default Administrator Account

```bash
Email: admin@gaya.local
Password: admin123
```

> ⚠️ **Important**: Change the default password immediately in production!

## 📁 Project Structure

```
src/
├── common/                    # Shared utilities and components
│   ├── constants/            # System constants (roles, permissions)
│   ├── decorators/           # Custom decorators (@CurrentUser, @Public, etc.)
│   ├── dto/                  # Common DTOs (pagination, etc.)
│   ├── filters/              # Exception filters
│   ├── guards/               # Auth guards (JWT, Roles, Permissions)
│   └── utils/                # Utility functions
├── i18n/                     # Internationalization files
│   ├── en/                   # English translations
│   │   └── messages.json
│   └── fr/                   # French translations
│       └── messages.json
├── modules/                  # Feature modules
│   ├── auth/                 # Authentication & authorization
│   │   ├── dto/              # Auth DTOs
│   │   ├── guards/           # Local auth guards
│   │   ├── services/         # RefreshToken, TokenCleanup services
│   │   └── strategies/       # JWT, Local strategies
│   ├── users/                # User management
│   ├── apis/                 # API management & synchronization
│   │   └── services/         # SwaggerParser, Sync services
│   ├── roles/                # Role management
│   ├── permissions/          # Permission management
│   ├── categories/           # API categorization
│   ├── collections/          # API collections
│   ├── notifications/        # Notification system
│   └── activity/             # Audit trail
├── prisma/                   # Database configuration
│   ├── migrations/           # Database migrations
│   ├── schema.prisma         # Database schema
│   └── seed.ts              # Initial data seeding
├── app.module.ts            # Root application module
└── main.ts                  # Application entry point
```

## 🗃️ Database Schema

### Core Entities

- **Users** - User profiles with authentication data
- **Roles & Permissions** - RBAC system with granular permissions
- **RefreshTokens** - Secure token management with rotation
- **APIs** - API definitions with metadata and security levels
- **ApiVersions** - Version control for API specifications
- **Collections** - API groupings and organization
- **Categories** - API classification system
- **Activities** - Comprehensive audit trail
- **Notifications** - Real-time user notifications
- **SyncLogs** - API synchronization history

### Useful Prisma Commands

```bash
# Generate client after schema changes
npx prisma generate

# Create a new migration
npx prisma migrate dev --name migration_name

# Deploy migrations in production
npx prisma migrate deploy

# Open database browser
npx prisma studio

# Reset database (development only)
npx prisma migrate reset

# Seed the database
npx prisma db seed
```

## 🌐 API Synchronization

GAYA can automatically synchronize APIs from external Swagger/OpenAPI sources:

### Features
- **Configurable polling intervals** for automatic updates
- **Change detection** through specification comparison
- **Automatic versioning** when changes are detected
- **Error handling** with retry logic and backoff
- **Detailed sync logs** for troubleshooting

### Configuration
```typescript
// Enable sync when creating an API
{
  "sourceType": "URL",
  "sourceUrl": "https://api.example.com/swagger.json",
  "syncEnabled": true,
  "syncInterval": 60  // minutes
}
```

## 🌍 Internationalization

The API supports multiple languages with automatic content negotiation:

### Usage
- **HTTP Headers**: `Accept-Language: fr` or `Accept-Language: en`
- **Query Parameter**: `?lang=fr` or `?lang=en`
- **Default Language**: French (configurable via environment)

### Supported Languages
- **French (fr)** - Default
- **English (en)** - Fallback

## 🔒 Security Features

- **JWT Authentication** with configurable expiration
- **Refresh Token Rotation** for enhanced security
- **bcrypt Password Hashing** with salt rounds
- **Rate Limiting** via @nestjs/throttler
- **Input Validation** using class-validator
- **SQL Injection Protection** via Prisma ORM
- **CORS Configuration** for cross-origin requests
- **Audit Logging** for security monitoring

## 📊 API Endpoints Overview

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Token refresh
- `POST /auth/logout` - User logout
- `POST /auth/revoke` - Revoke specific token
- `GET /auth/tokens` - List active tokens

### API Management
- `GET /apis` - List APIs with pagination and filters
- `POST /apis` - Create new API
- `GET /apis/:id` - Get API details
- `PUT /apis/:id` - Update API
- `DELETE /apis/:id` - Delete API
- `POST /apis/:id/sync` - Manual sync trigger

### User Management
- `GET /users` - List users (admin only)
- `POST /users` - Create user (admin only)
- `GET /users/:id` - Get user details
- `PUT /users/:id` - Update user
- `GET /users/me` - Get current user profile

### Collections
- `GET /collections` - List collections
- `POST /collections` - Create collection
- `GET /collections/public` - Public collections
- `POST /collections/:id/apis` - Add API to collection

## 🧪 Testing

### Running Tests

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov

# End-to-end tests
npm run test:e2e
```

### Test Structure
- **Unit Tests** - Individual component testing
- **Integration Tests** - Module interaction testing
- **E2E Tests** - Full application workflow testing

## 🚀 Deployment

### Docker Deployment (Recommended)

```dockerfile
# Dockerfile provided for containerized deployment
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

### Manual VPS Deployment

1. **Server Setup**
   - Install Node.js 18+, PostgreSQL 12+
   - Create database and user
   - Configure firewall and security

2. **Application Deployment**
   ```bash
   # Clone repository
   git clone <repo-url> gaya-backend
   cd gaya-backend
   
   # Install dependencies
   npm ci --only=production
   
   # Configure environment
   cp .env.example .env
   # Edit .env with production values
   
   # Database setup
   npx prisma migrate deploy
   npx prisma db seed
   
   # Build application
   npm run build
   
   # Start with PM2
   npm install -g pm2
   pm2 start dist/main.js --name gaya-backend
   pm2 save
   ```

3. **Reverse Proxy (Nginx)**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

## 🔧 Development

### Adding New Features

1. **Generate Module**
   ```bash
   nest generate module feature-name
   nest generate service feature-name
   nest generate controller feature-name
   ```

2. **Database Changes**
   - Update `schema.prisma`
   - Create migration: `npx prisma migrate dev`
   - Update seed data if needed

3. **Add Permissions**
   - Define in `src/common/constants/permissions.constants.ts`
   - Update role assignments in seed file

4. **Implement Business Logic**
   - Create DTOs with validation
   - Implement service methods
   - Add controller endpoints with proper guards
   - Write comprehensive tests

### Code Style

The project uses:
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript** - Type safety
- **Conventional Commits** - Commit message format

## 📄 License

This project is private and proprietary.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For support and questions, please contact the development team or create an issue in the project repository.

---

**GAYA** - Centralizing APIs, Empowering Teams 🚀