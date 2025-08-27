# GAYA API Platform - API Documentation

## Overview

The GAYA API Platform provides a comprehensive REST API for managing and centralizing APIs across your organization. This document outlines all available endpoints, authentication methods, and data structures.

## Base URL

```
https://your-domain.com/api
```

For development:
```
http://localhost:3000
```

## Authentication

GAYA uses JWT-based authentication with refresh token support for enhanced security.

### Authentication Flow

1. **Login** to obtain access and refresh tokens
2. **Include access token** in Authorization header for API calls
3. **Refresh token** when access token expires
4. **Logout** to revoke refresh tokens

### Token Lifetimes

- **Access Token**: 1 hour
- **Refresh Token**: 7 days (rotated on each use)

## API Endpoints

### Authentication Endpoints

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "abc123def456ghi789...",
  "expires_in": 3600,
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "roles": [
      {
        "id": "role-uuid",
        "name": "api_manager",
        "displayName": "API Manager"
      }
    ]
  },
  "message": "Login successful"
}
```

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "password123",
  "firstName": "Jane",
  "lastName": "Smith"
}
```

#### Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "your-refresh-token"
}
```

#### Logout
```http
POST /auth/logout
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "refresh_token": "optional-refresh-token"
}
```

#### Revoke Token
```http
POST /auth/revoke
Content-Type: application/json

{
  "refresh_token": "token-to-revoke"
}
```

#### Get Active Tokens
```http
GET /auth/tokens
Authorization: Bearer <access_token>
```

### API Management Endpoints

#### List APIs
```http
GET /apis?page=1&size=10&search=keyword&category=auth&securityLevel=PUBLIC
Authorization: Bearer <access_token> (optional for public APIs)
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `size` (optional): Items per page (default: 10, max: 100)
- `search` (optional): Search in name, title, description, tags
- `category` (optional): Filter by category
- `securityLevel` (optional): Filter by security level

**Response:**
```json
{
  "data": [
    {
      "id": "api-uuid",
      "name": "Payment API",
      "title": "Payment Processing API",
      "description": "Handles payment transactions",
      "category": "payments",
      "securityLevel": "INTERNAL",
      "sourceType": "URL",
      "sourceUrl": "https://api.example.com/swagger.json",
      "tags": ["payments", "transactions"],
      "syncEnabled": true,
      "syncInterval": 60,
      "lastSyncAt": "2024-01-15T10:30:00Z",
      "isActive": true,
      "isOnline": true,
      "viewCount": 150,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-15T10:30:00Z",
      "user": {
        "id": "user-uuid",
        "email": "creator@example.com",
        "firstName": "John",
        "lastName": "Creator"
      },
      "versions": [
        {
          "id": "version-uuid",
          "version": "1.2.0",
          "isActive": true,
          "isCurrent": true,
          "createdAt": "2024-01-15T10:30:00Z"
        }
      ],
      "_count": {
        "favorites": 25,
        "versions": 5
      }
    }
  ],
  "currentPage": 1,
  "totalPages": 5,
  "totalElements": 47,
  "size": 10,
  "hasNext": true,
  "hasPrevious": false
}
```

#### Create API
```http
POST /apis
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "New Payment API",
  "description": "API for processing payments",
  "category": "payments",
  "securityLevel": "INTERNAL",
  "sourceType": "URL",
  "sourceUrl": "https://api.example.com/swagger.json",
  "tags": ["payments", "finance"],
  "syncEnabled": true,
  "syncInterval": 60
}
```

#### Get API Details
```http
GET /apis/{apiId}
Authorization: Bearer <access_token> (optional for public APIs)
```

#### Update API
```http
PUT /apis/{apiId}
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "description": "Updated description",
  "category": "finance",
  "tags": ["payments", "billing", "finance"]
}
```

#### Delete API
```http
DELETE /apis/{apiId}
Authorization: Bearer <access_token>
```

#### Sync API
```http
POST /apis/{apiId}/sync
Authorization: Bearer <access_token>
```

#### Toggle API Favorite
```http
POST /apis/{apiId}/favorite
Authorization: Bearer <access_token>
```

### User Management Endpoints

#### List Users (Admin Only)
```http
GET /users?page=1&size=10&search=john
Authorization: Bearer <access_token>
```

#### Create User (Admin Only)
```http
POST /users
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "password123",
  "firstName": "New",
  "lastName": "User"
}
```

#### Get Current User Profile
```http
GET /users/me
Authorization: Bearer <access_token>
```

#### Get User Details
```http
GET /users/{userId}
Authorization: Bearer <access_token>
```

#### Update User
```http
PUT /users/{userId}
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "firstName": "Updated",
  "lastName": "Name"
}
```

#### Assign Role to User
```http
POST /users/{userId}/roles/{roleId}
Authorization: Bearer <access_token>
```

#### Remove Role from User
```http
DELETE /users/{userId}/roles/{roleId}
Authorization: Bearer <access_token>
```

#### Get User Permissions
```http
GET /users/{userId}/permissions
Authorization: Bearer <access_token>
```

### Collection Endpoints

#### List Collections
```http
GET /collections?page=1&size=10&public=true
Authorization: Bearer <access_token> (optional)
```

#### Get Public Collections
```http
GET /collections/public?page=1&size=10
```

#### Create Collection
```http
POST /collections
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Frontend APIs",
  "description": "Collection of APIs used by frontend applications",
  "isPublic": true,
  "tags": ["frontend", "ui"]
}
```

#### Get Collection Details
```http
GET /collections/{collectionId}
Authorization: Bearer <access_token> (optional for public collections)
```

#### Add API to Collection
```http
POST /collections/{collectionId}/apis
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "apiId": "api-uuid",
  "notes": "Important API for user authentication"
}
```

#### Remove API from Collection
```http
DELETE /collections/{collectionId}/apis/{apiId}
Authorization: Bearer <access_token>
```

### Category Endpoints

#### List Categories
```http
GET /categories
```

**Response:**
```json
[
  {
    "id": "category-uuid",
    "name": "authentication",
    "displayName": "Authentication",
    "description": "APIs related to user authentication",
    "icon": "🔐",
    "color": "#ff5722",
    "order": 1,
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### Create Category (Admin Only)
```http
POST /categories
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "payments",
  "displayName": "Payments",
  "description": "Payment processing APIs",
  "icon": "💳",
  "color": "#4caf50",
  "order": 10
}
```

### Role Management Endpoints

#### List Roles
```http
GET /roles
Authorization: Bearer <access_token>
```

#### Create Role (Admin Only)
```http
POST /roles
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "custom_role",
  "displayName": "Custom Role",
  "description": "A custom role for specific needs",
  "priority": 50
}
```

### Permission Endpoints

#### List Permissions
```http
GET /permissions
Authorization: Bearer <access_token>
```

### Activity Endpoints

#### Get User Activities
```http
GET /activity/user/{userId}?page=1&size=20
Authorization: Bearer <access_token>
```

#### Get API Activities
```http
GET /activity/api/{apiId}?page=1&size=20
Authorization: Bearer <access_token>
```

### Notification Endpoints

#### Get User Notifications
```http
GET /notifications?page=1&size=20
Authorization: Bearer <access_token>
```

#### Mark Notification as Read
```http
PUT /notifications/{notificationId}/read
Authorization: Bearer <access_token>
```

#### Mark All Notifications as Read
```http
PUT /notifications/read-all
Authorization: Bearer <access_token>
```

## Data Models

### API Model
```json
{
  "id": "string (UUID)",
  "name": "string (unique)",
  "title": "string (nullable)",
  "description": "string (nullable)",
  "category": "string (nullable)",
  "securityLevel": "PUBLIC|INTERNAL|RESTRICTED|CONFIDENTIAL|SECRET",
  "sourceType": "URL|UPLOAD",
  "sourceUrl": "string (nullable)",
  "swaggerJson": "object",
  "metadata": "object (nullable)",
  "tags": "string[]",
  "syncEnabled": "boolean",
  "syncInterval": "number (nullable)",
  "lastSyncAt": "datetime (nullable)",
  "lastSyncError": "string (nullable)",
  "isActive": "boolean",
  "isOnline": "boolean",
  "lastCheckAt": "datetime (nullable)",
  "viewCount": "number",
  "createdAt": "datetime",
  "updatedAt": "datetime",
  "createdBy": "string (UUID)"
}
```

### User Model
```json
{
  "id": "string (UUID)",
  "email": "string (unique)",
  "firstName": "string (nullable)",
  "lastName": "string (nullable)",
  "avatar": "string (nullable)",
  "isEmailVerified": "boolean",
  "emailVerifiedAt": "datetime (nullable)",
  "lastLoginAt": "datetime (nullable)",
  "isActive": "boolean",
  "preferences": "object (nullable)",
  "createdAt": "datetime",
  "updatedAt": "datetime"
}
```

### Collection Model
```json
{
  "id": "string (UUID)",
  "name": "string",
  "description": "string (nullable)",
  "isPublic": "boolean",
  "tags": "string[]",
  "createdAt": "datetime",
  "updatedAt": "datetime",
  "createdBy": "string (UUID)"
}
```

## Error Handling

### Error Response Format
```json
{
  "statusCode": 400,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/apis",
  "message": "Validation error message"
}
```

### Common HTTP Status Codes

- **200** - Success
- **201** - Created
- **400** - Bad Request (validation errors)
- **401** - Unauthorized (missing or invalid token)
- **403** - Forbidden (insufficient permissions)
- **404** - Not Found
- **409** - Conflict (duplicate resources)
- **422** - Unprocessable Entity
- **429** - Too Many Requests (rate limiting)
- **500** - Internal Server Error

### Error Messages

Error messages are localized based on the `Accept-Language` header or `lang` query parameter:

- **French**: `Accept-Language: fr`
- **English**: `Accept-Language: en`

## Rate Limiting

API endpoints are rate-limited to prevent abuse:

- **Default**: 100 requests per minute per IP
- **Authenticated users**: Higher limits may apply
- **Rate limit headers** included in responses:
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`

## Security Considerations

### API Security Levels

1. **PUBLIC** - No authentication required
2. **INTERNAL** - Valid authentication required
3. **RESTRICTED** - Special permissions required
4. **CONFIDENTIAL** - High-level permissions required
5. **SECRET** - Highest level permissions required

### Best Practices

1. **Always use HTTPS** in production
2. **Store refresh tokens securely** (httpOnly cookies recommended)
3. **Rotate refresh tokens** regularly
4. **Implement proper CORS** policies
5. **Validate and sanitize** all input data
6. **Monitor API usage** for suspicious activity

## SDK and Client Libraries

Official SDKs and client libraries will be available for:

- **JavaScript/TypeScript** (Web and Node.js)
- **Python** (Django/Flask integration)
- **Java** (Spring Boot integration)
- **PHP** (Laravel integration)

## Webhooks

GAYA supports webhooks for real-time notifications:

### Supported Events

- `api.created`
- `api.updated` 
- `api.deleted`
- `api.synced`
- `collection.created`
- `collection.updated`
- `user.registered`

### Webhook Configuration

```http
POST /webhooks
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "url": "https://your-app.com/webhook",
  "events": ["api.created", "api.updated"],
  "secret": "optional-webhook-secret"
}
```

---

For more detailed information and examples, visit the interactive Swagger documentation at `/api-docs` when the application is running.