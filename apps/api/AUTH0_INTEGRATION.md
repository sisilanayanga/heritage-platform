# Auth0 Integration Guide

## Overview
This API implements a complete multi-tenant authentication system using Auth0 with the following features:
- Single Auth0 application for all tenants
- Tenant claims encoded in JWT tokens
- User registration with tenant creation
- Invite-based user joining
- Tenant isolation via TenantGuard

## Architecture

### Authentication Flow

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend                             │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│               Auth0 (OAuth Provider)                    │
│  - Authenticates user credentials                       │
│  - Issues access tokens                                 │
│  - Provides user info                                   │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│          API: /auth/login endpoint                      │
│  1. Exchange Auth0 code for access token                │
│  2. Fetch user info from Auth0                          │
│  3. Look up user in database                            │
│  4. Generate custom JWT with tenantId                   │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│           JWT Token with Claims                         │
│  {                                                      │
│    "sub": "user-id",                                   │
│    "email": "user@example.com",                        │
│    "tenantId": "tenant-123",   ← Multi-tenant key     │
│    "role": "admin",                                    │
│    "exp": 1234567890                                   │
│  }                                                      │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│    Protected Routes (JwtAuthGuard + TenantGuard)        │
│  - Validate JWT signature                               │
│  - Verify x-tenant-id header matches token             │
│  - Only allow access to requested tenant if authorized  │
└─────────────────────────────────────────────────────────┘
```

## Setup Instructions

### 1. Create Auth0 Application

1. Go to [Auth0 Dashboard](https://manage.auth0.com)
2. Create a new application → Regular Web Application
3. Name it "Heritage Platform API"
4. Get your credentials:
   - **AUTH0_DOMAIN**: Your Auth0 domain (e.g., `your-tenant.auth0.com`)
   - **AUTH0_CLIENT_ID**: Application Client ID
   - **AUTH0_CLIENT_SECRET**: Application Client Secret
   - **AUTH0_AUDIENCE**: API Audience (create a new API in Auth0)

### 2. Configure Auth0 Settings

**Application URIs:**
- Allowed Logout URLs: `http://localhost:3000`, `http://localhost:5173`
- Allowed Callback URLs: `http://localhost:3000/callback`, `http://localhost:5173/callback`
- Allowed Web Origins: `http://localhost:5173`

### 3. Update Environment Variables

Add to `.env`:
```
AUTH0_DOMAIN=your-tenant.auth0.com
AUTH0_CLIENT_ID=your_client_id_here
AUTH0_CLIENT_SECRET=your_client_secret_here
AUTH0_AUDIENCE=https://heritage-api.example.com
JWT_SECRET=your-secure-jwt-secret-key-here
```

### 4. Database Setup

Run migrations to create Invite table:
```bash
npx prisma migrate dev
```

## API Endpoints

### Public Endpoints (No Auth Required)

#### `POST /api/auth/login`
Exchange Auth0 authorization code for JWT token.

**Request:**
```json
{
  "code": "auth0_authorization_code",
  "state": "optional_state_parameter"
}
```

**Headers:**
```
x-redirect-uri: http://localhost:3000/callback
```

**Response:**
```json
{
  "jwt": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe",
    "tenantId": "tenant-123",
    "role": "admin",
    "tenant": {
      "id": "tenant-123",
      "name": "My Company"
    }
  }
}
```

#### `POST /api/auth/register`
Register as a new tenant admin (creates tenant and user).

**Request:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "tenantName": "My Company"
}
```

**Response:**
```json
{
  "user": { "id": "...", "email": "...", ... },
  "tenant": { "id": "...", "name": "..." },
  "message": "Tenant created successfully. Complete Auth0 registration to activate account."
}
```

#### `POST /api/auth/join-tenant`
Join an existing tenant using an invite code.

**Request:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "inviteCode": "abc123def456"
}
```

**Response:**
```json
{
  "user": { "id": "...", "email": "...", ... },
  "tenantId": "tenant-123",
  "message": "Successfully joined tenant. Complete Auth0 registration to activate."
}
```

### Protected Endpoints (Requires JWT + Tenant)

All requests must include:
```
Authorization: Bearer <jwt_token>
x-tenant-id: tenant-123
```

#### `POST /api/auth/invites`
Create an invite for a new user.

**Request:**
```json
{
  "email": "newuser@example.com",
  "role": "member"
}
```

**Response:**
```json
{
  "invite": {
    "id": "...",
    "code": "abc123def456",
    "email": "newuser@example.com",
    "expiresAt": "2026-08-22T00:00:00Z",
    ...
  },
  "message": "Invite created. Share the invite code with the user."
}
```

#### `GET /api/auth/me`
Get current user profile.

**Response:**
```json
{
  "sub": "user-123",
  "email": "user@example.com",
  "name": "John Doe",
  "tenantId": "tenant-123",
  "role": "admin"
}
```

#### `GET /api/auth`
List all users in current tenant.

**Response:**
```json
[
  {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe",
    "tenantId": "tenant-123",
    "role": "admin"
  }
]
```

## Frontend Integration Example

```typescript
// Frontend login flow
async function login(authCode: string) {
  // 1. Exchange Auth0 code for backend JWT
  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-redirect-uri': window.location.origin + '/callback'
    },
    body: JSON.stringify({ code: authCode })
  });

  const { jwt, user } = await response.json();

  // 2. Store JWT and tenant ID
  localStorage.setItem('jwt', jwt);
  localStorage.setItem('tenantId', user.tenantId);

  // 3. Configure API client to include JWT and tenant header
  api.defaults.headers.Authorization = `Bearer ${jwt}`;
  api.defaults.headers['x-tenant-id'] = user.tenantId;

  return user;
}

// Registration flow
async function registerTenant(email: string, name: string, tenantName: string) {
  const response = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name, tenantName })
  });

  const data = await response.json();
  // User needs to complete Auth0 registration next
  return data;
}

// Join tenant via invite
async function joinTenant(email: string, name: string, inviteCode: string) {
  const response = await fetch('http://localhost:3000/api/auth/join-tenant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name, inviteCode })
  });

  const data = await response.json();
  // User needs to complete Auth0 registration next
  return data;
}
```

## Security Features

### 1. Tenant Isolation
- **TenantGuard** validates that `x-tenant-id` header matches JWT token's `tenantId`
- All database queries include `where: { tenantId }` filter
- Cross-tenant access returns 403 Forbidden

### 2. JWT with Tenant Claims
- Custom JWT includes `tenantId` and `role` claims
- Token is signed with backend secret (HS256)
- Cannot be forged without backend secret
- Includes expiration (7 days)

### 3. Invite Code Protection
- Invite codes are cryptographically random
- Expire after 7 days
- One-time use (deleted after claim)
- Validated against email to prevent reuse

### 4. Password Security
- Passwords never touch the API (Auth0 handles them)
- Auth0 provides enterprise-grade password policies
- Supports passwordless, 2FA, and SSO

## Multi-Tenancy Model

```
Tenant A                          Tenant B
├── Users                         ├── Users
│   ├── admin@company-a.com       │   ├── admin@company-b.com
│   └── user@company-a.com        │   └── user@company-b.com
├── People                        ├── People
├── Relationships                 ├── Relationships
└── Families                       └── Families

JWT contains: tenantId = "tenant-a"
User can only access Tenant A data via TenantGuard
```

## Troubleshooting

### "User not found" Error on Login
- Likely the user hasn't registered yet
- Guide user to registration flow first

### "Invalid invite code" Error
- Code has expired (7 days)
- Code doesn't exist
- Admin should generate a new invite

### "Tenant mismatch" Error
- x-tenant-id header doesn't match JWT tenantId
- User trying to access wrong tenant
- This is a security feature (returns 403)

### Auth0 Token Exchange Fails
- Check AUTH0_CLIENT_ID and AUTH0_CLIENT_SECRET
- Verify AUTH0_DOMAIN is correct
- Confirm redirect_uri matches Auth0 app settings
- Check Network tab for actual error message

## Testing

### Login Flow
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -H "x-redirect-uri: http://localhost:3000/callback" \
  -d '{"code": "your_auth0_code"}'
```

### Protected Endpoint
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <jwt_token>" \
  -H "x-tenant-id: <tenant-id>"
```

## Environment Variables Reference

| Variable | Required | Example |
|----------|----------|---------|
| `AUTH0_DOMAIN` | Yes | `your-tenant.auth0.com` |
| `AUTH0_CLIENT_ID` | Yes | `abc123xyz789...` |
| `AUTH0_CLIENT_SECRET` | Yes | `secret_key_here...` |
| `AUTH0_AUDIENCE` | Yes | `https://heritage-api.example.com` |
| `JWT_SECRET` | Yes | `your-secure-key-min-32-chars` |
| `DATABASE_URL` | Yes | `postgresql://user:pass@host/db` |

## Recommended Auth0 Flows

1. **New Tenant Registration:**
   - User fills signup form (email, name, company name)
   - Call `/api/auth/register` to create tenant/user
   - Redirect to Auth0 login (they complete Auth0 signup)
   - Call `/api/auth/login` with Auth0 code
   - User is authenticated and can use app

2. **Invite Team Members:**
   - Admin creates invite via `/api/auth/invites`
   - Share invite code with team member
   - Team member uses `/api/auth/join-tenant` with code
   - Redirect to Auth0 login to complete signup
   - New user joins existing tenant

3. **Existing User Login:**
   - User logs in with Auth0
   - Call `/api/auth/login` with Auth0 code
   - Returns JWT with their tenantId
   - Can now access all protected endpoints
