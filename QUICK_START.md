# GAYA API Platform - Quick Start Guide

Get up and running with GAYA in less than 5 minutes!

## 🚀 Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 12+ ([Download](https://www.postgresql.org/download/))
- **npm** or **yarn** (comes with Node.js)

## ⚡ Quick Installation

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd gaya-backend

# Install dependencies
npm install
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb gaya

# Copy environment configuration
cp .env.example .env
```

**Edit `.env` file with your database credentials:**
```env
DATABASE_URL="postgresql://your_username:your_password@localhost:5432/gaya?schema=public"
JWT_SECRET="your-super-secret-key"
```

### 3. Initialize Database

```bash
# Generate Prisma client
npx prisma generate

# Apply database schema
npx prisma db push

# Seed initial data (admin user, roles, permissions)
npx prisma db seed
```

### 4. Start the Application

```bash
# Development mode (auto-reload)
npm run start:dev

# Or production build
npm run build
npm run start:prod
```

🎉 **Done!** Your API is now running at http://localhost:3000

## 📖 Access Documentation

- **Swagger UI**: http://localhost:3000/api-docs
- **Database Browser**: `npx prisma studio` (opens at http://localhost:5555)

## 🔑 Default Login

Use these credentials to access the admin account:

```
Email: admin@gaya.local
Password: admin123
```

⚠️ **Change this password immediately in production!**

## 🧪 Test the API

### 1. Login and Get Tokens

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@gaya.local",
    "password": "admin123"
  }'
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "abc123def456...",
  "expires_in": 3600,
  "user": {
    "id": "user-id",
    "email": "admin@gaya.local",
    "firstName": "Super",
    "lastName": "Admin",
    "roles": [{"name": "super_admin", "displayName": "Super Admin"}]
  }
}
```

### 2. Create Your First API

```bash
# Replace <ACCESS_TOKEN> with your actual token
curl -X POST http://localhost:3000/apis \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{
    "name": "My First API",
    "description": "A test API for learning GAYA",
    "category": "testing",
    "securityLevel": "PUBLIC",
    "sourceType": "UPLOAD",
    "swaggerJson": {
      "openapi": "3.0.0",
      "info": {
        "title": "Test API",
        "version": "1.0.0"
      },
      "paths": {
        "/hello": {
          "get": {
            "summary": "Say hello",
            "responses": {
              "200": {"description": "Success"}
            }
          }
        }
      }
    },
    "tags": ["test", "demo"]
  }'
```

### 3. List APIs

```bash
# Public endpoint - no authentication required
curl http://localhost:3000/apis?page=1&size=10
```

### 4. Refresh Your Token

```bash
curl -X POST http://localhost:3000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "<YOUR_REFRESH_TOKEN>"
  }'
```

## 🛠️ Development Commands

```bash
# Development with auto-reload
npm run start:dev

# Build for production
npm run build

# Run tests
npm run test

# Run tests with coverage
npm run test:cov

# Lint and format code
npm run lint

# Database commands
npx prisma studio          # Database browser
npx prisma generate        # Regenerate client
npx prisma db push         # Apply schema changes
npx prisma db seed         # Seed data
npx prisma migrate reset   # Reset database (dev only)
```

## 🌍 Multi-language Support

GAYA supports French and English. Use these headers:

```bash
# French responses (default)
curl -H "Accept-Language: fr" http://localhost:3000/apis

# English responses
curl -H "Accept-Language: en" http://localhost:3000/apis

# Or use query parameter
curl http://localhost:3000/apis?lang=en
```

## 🔐 Understanding Security Levels

GAYA uses 5 security tiers for APIs:

| Level | Access | Description |
|-------|--------|-------------|
| `PUBLIC` | Everyone | No authentication required |
| `INTERNAL` | Authenticated users | Company-wide access |
| `RESTRICTED` | Special permissions | Team-specific access |
| `CONFIDENTIAL` | High-level permissions | Sensitive data |
| `SECRET` | Highest permissions | Maximum security |

## 🎭 User Roles

Default roles in the system:

- **Super Admin** - Complete system control
- **Admin** - User and API management
- **API Manager** - API operations only
- **Contributor** - Own API management
- **Viewer** - Read-only access

## 📂 Key Directories

```
backend/
├── src/
│   ├── modules/auth/      # Authentication & JWT
│   ├── modules/apis/      # API management
│   ├── modules/users/     # User management
│   ├── common/            # Shared utilities
│   └── i18n/              # Translations (fr/en)
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Initial data
├── test/                  # Test files
└── docs/                  # Documentation
```

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
pg_isready

# Test connection
psql -h localhost -U your_username -d gaya
```

### Port Already in Use

```bash
# Check what's using port 3000
netstat -an | grep 3000

# Kill process (replace PID)
kill -9 <PID>

# Or use different port
PORT=3001 npm run start:dev
```

### Prisma Issues

```bash
# Reset everything (development only)
npx prisma migrate reset

# Regenerate client
npx prisma generate

# Check database status
npx prisma db push --preview-feature
```

### JWT Token Issues

- Make sure your `JWT_SECRET` is set in `.env`
- Check token expiration time
- Verify the token format in Authorization header: `Bearer <token>`

## 🚀 Next Steps

1. **Explore the API** using Swagger UI at http://localhost:3000/api-docs
2. **Create custom roles** and permissions for your team
3. **Import existing APIs** from Swagger URLs
4. **Set up collections** to organize your APIs
5. **Configure webhooks** for real-time notifications
6. **Deploy to production** using Docker or PM2

## 📚 Learn More

- [Full README](README.md) - Complete documentation
- [API Documentation](API_DOCUMENTATION.md) - Detailed endpoint reference
- [Database Schema](prisma/schema.prisma) - Data model reference
- [Environment Variables](.env.example) - Configuration options

## 🤝 Need Help?

- Check the [Swagger documentation](http://localhost:3000/api-docs)
- Look for examples in the `test/` directory
- Create an issue in the project repository

---

**Happy coding with GAYA!** 🎉