# Auth0 Database Login Setup - Complete Guide

## PART 1: Auth0 Console Configuration

### Step 1: Create Auth0 Account & Tenant
1. Go to https://auth0.com
2. Sign up / Login
3. Create or select a tenant
4. Go to Dashboard

### Step 2: Create a New Application
1. Left sidebar → Applications → Applications
2. Click "+ Create Application"
3. Name: `Heritage Platform API`
4. Choose: **Regular Web Application**
5. Click "Create"

### Step 3: Get Your Credentials
In the Application settings, copy:
- **Domain**: `xxx-xxxxx.us.auth0.com` (top right of dashboard)
- **Client ID**: Under "Basic Information"
- **Client Secret**: Under "Basic Information"

### Step 4: Create API Resource (Audience)
1. Left sidebar → APIs
2. Click "+ Create API"
3. Name: `Heritage Platform API`
4. Identifier: `https://heritage-api.example.com`
5. Signing Algorithm: `RS256`
6. Click "Create"

### Step 5: Set Application URIs
In your Application settings, go to "Settings" tab and set:

**Allowed Callback URLs:**
```
http://localhost:3000/callback
http://localhost:3000/api/auth/callback
```

**Allowed Logout URLs:**
```
http://localhost:3000
http://localhost:3000/login
```

**Allowed Web Origins:**
```
http://localhost:3000
http://localhost:5173
```

**Application Login URI:**
```
http://localhost:3000/login
```

Click "Save Changes"

### Step 6: Setup Database Connection (Username/Password)
1. Left sidebar → Authentication → Database
2. Click "+ Create DB Connection"
3. Name: `Username-Password Authentication`
4. Enable "Require username"
5. Click "Create"

Now go to "Applications" tab in Database settings:
- Enable this database for your Heritage Platform API application
- Click "Save"

---

## PART 2: Backend Environment Variables

Update `.env` in `apps/api/`:

```env
# Auth0 Credentials
AUTH0_DOMAIN=xxx-xxxxx.us.auth0.com
AUTH0_CLIENT_ID=your_client_id_here
AUTH0_CLIENT_SECRET=your_client_secret_here
AUTH0_AUDIENCE=https://heritage-api.example.com

# JWT Token Configuration
JWTAccessTokenSecret=j4m#bs2Yu0Wf3Dx?A[9W{6ntjqqeU+2G
JWTAccessTokenExpiration=15
JWTRefreshTokenSecret=435045d4-1c0d-478c-a45c-7bcdae7779a0
JWTRefreshTokenExpiration=7

# Database
DATABASE_URL=postgresql://heritage_svc:heritage%40svc@localhost:5432/heritage_platform

# Other
JWT_SECRET=your-secure-jwt-secret-key-here
NODE_ENV=development
PORT=3000
```

---

## PART 3: Testing with Swagger

### Step 1: Start the API
```bash
cd c:\Repos\new-projects\heritage-platform\apps\api
npm run start:dev
```

Wait for:
```
[NestApplication] Nest application successfully started
```

### Step 2: Open Swagger
Navigate to: **http://localhost:3000/api/docs**

You should see all endpoints listed.

---

## PART 4: User Registration Flow

### Step 4.1: Test Registration in Swagger

1. **Find endpoint:** Look for `POST /auth/register`
2. **Click** "Try it out"
3. **Enter JSON body:**
```json
{
  "email": "testuser@example.com",
  "name": "Test User",
  "tenantName": "My Test Company"
}
```

4. **Click** "Execute"

**Expected Response (201):**
```json
{
  "user": {
    "id": "auth0_1723816506428_0.123...",
    "email": "testuser@example.com",
    "name": "Test User",
    "tenantId": "cuid123...",
    "role": "admin",
    "createdAt": "2026-08-17T00:00:00Z",
    "updatedAt": "2026-08-17T00:00:00Z"
  },
  "tenant": {
    "id": "cuid123...",
    "name": "My Test Company",
    "createdAt": "2026-08-17T00:00:00Z",
    "updatedAt": "2026-08-17T00:00:00Z"
  },
  "message": "Tenant created successfully. Complete Auth0 registration to activate account."
}
```

### Step 4.2: Complete Auth0 Registration
After registration, you need to complete Auth0 setup:

1. Go to Auth0 Dashboard
2. Users & Roles → Users
3. Find `testuser@example.com`
4. Click the user
5. Click "Change password" tab
6. Set their password (they can change it later)
7. Check "Mark email as verified"

---

## PART 5: Login Flow with Auth0

### Step 5.1: Get Auth0 Authorization Code

You need to get an authorization code from Auth0 first. There are two ways:

#### Option A: Use Auth0 Universal Login (Easiest for Testing)
1. Open Auth0 dashboard
2. Test → Applications → Heritage Platform API
3. Click "Try" button
4. Login with `testuser@example.com` and the password you set
5. You'll be redirected - copy the `code` from URL parameter

#### Option B: Manual Authorization URL
Visit this URL in your browser:
```
https://xxx-xxxxx.us.auth0.com/authorize?
  client_id=YOUR_CLIENT_ID&
  redirect_uri=http://localhost:3000/callback&
  response_type=code&
  scope=openid profile email&
  audience=https://heritage-api.example.com
```

Replace `xxx-xxxxx` and `YOUR_CLIENT_ID` with your actual values.

### Step 5.2: Exchange Code for JWT in Swagger

1. **Find endpoint:** `POST /auth/login`
2. **Click** "Try it out"
3. **Enter body:**
```json
{
  "code": "YOUR_CODE_FROM_AUTH0"
}
```

4. **Add header:** Click "Add request header"
   - Name: `x-redirect-uri`
   - Value: `http://localhost:3000/callback`

5. **Click** "Execute"

**Expected Response (200):**
```json
{
  "jwt": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "auth0_1723816506428_0.123...",
    "email": "testuser@example.com",
    "name": "Test User",
    "tenantId": "cuid123...",
    "role": "admin",
    "tenant": {
      "id": "cuid123...",
      "name": "My Test Company"
    }
  }
}
```

**Save this JWT token** - you'll need it for protected endpoints!

---

## PART 6: Test Protected Endpoints

### Step 6.1: Authorize in Swagger

1. Click the green **"Authorize"** button at top right
2. Paste the JWT from login response:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
3. Click "Authorize"
4. Click "Close"

### Step 6.2: Test a Protected Endpoint

1. Find `GET /auth/me`
2. Click "Try it out"
3. Add header: `x-tenant-id: PASTE_YOUR_TENANT_ID`
4. Click "Execute"

**Expected Response:**
```json
{
  "sub": "auth0_1723816506428_0.123...",
  "email": "testuser@example.com",
  "name": "Test User",
  "tenantId": "cuid123...",
  "role": "admin"
}
```

---

## PART 7: Creating Additional Users (via Invites)

### Step 7.1: Create an Invite

1. Find `POST /auth/invites` (protected endpoint)
2. Make sure you're Authorized with your JWT
3. Click "Try it out"
4. Add header: `x-tenant-id: YOUR_TENANT_ID`
5. Enter body:
```json
{
  "email": "newuser@example.com",
  "role": "member"
}
```
6. Click "Execute"

**Expected Response:**
```json
{
  "invite": {
    "id": "cuid456...",
    "code": "abc123def456xyz789",
    "email": "newuser@example.com",
    "tenantId": "cuid123...",
    "role": "member",
    "expiresAt": "2026-08-24T00:00:00Z"
  },
  "message": "Invite created. Share the invite code with the user."
}
```

**Save the invite code!**

### Step 7.2: Join Tenant via Invite

1. Find `POST /auth/join-tenant` (public endpoint)
2. Click "Try it out"
3. Enter body:
```json
{
  "email": "newuser@example.com",
  "name": "New User",
  "inviteCode": "abc123def456xyz789"
}
```
4. Click "Execute"

**Expected Response:**
```json
{
  "user": {
    "id": "auth0_new_...",
    "email": "newuser@example.com",
    "name": "New User",
    "tenantId": "cuid123...",
    "role": "member"
  },
  "tenantId": "cuid123...",
  "message": "Successfully joined tenant. Complete Auth0 registration to activate."
}
```

### Step 7.3: Activate New User in Auth0

1. Go to Auth0 Dashboard → Users & Roles → Users
2. Find `newuser@example.com`
3. Set their password
4. Mark email as verified
5. They can now login!

---

## PART 8: Complete Login Sequence for New User

Once new user is set up in Auth0:

1. **Get Auth0 Code:**
   - Use Auth0 Universal Login or authorization URL
   - Login as `newuser@example.com`
   - Copy the code

2. **Exchange for JWT:**
   - Call `POST /auth/login` with the code
   - Get back JWT and user info

3. **Access Tenant Data:**
   - Authorize in Swagger with JWT
   - Set x-tenant-id header
   - Can now access all tenant resources

---

## TROUBLESHOOTING

### "Invalid invite code"
- Invite expired (7 days max)
- Typo in invite code
- **Solution:** Create new invite

### "Unauthorized - User not found"
- User not created in database yet
- **Solution:** Complete registration flow first

### "Tenant mismatch" (403 error)
- x-tenant-id header doesn't match JWT
- **Solution:** Check you're using correct tenantId from JWT

### Auth0 Connection Failed
- Check AUTH0_DOMAIN is correct
- Check CLIENT_ID and CLIENT_SECRET
- Verify Callback URLs in Auth0 dashboard
- Check that Database connection is enabled

### "Can't reach database"
- PostgreSQL not running
- Wrong DATABASE_URL
- **Solution:** Check .env and PostgreSQL status

---

## Quick Reference: Swagger Test Checklist

- [ ] Start API: `npm run start:dev`
- [ ] Open Swagger: http://localhost:3000/api/docs
- [ ] Register tenant: `POST /auth/register`
- [ ] Set password in Auth0 dashboard
- [ ] Get Auth0 code (Universal Login)
- [ ] Login: `POST /auth/login` with code
- [ ] Copy JWT token
- [ ] Click "Authorize" in Swagger
- [ ] Paste JWT
- [ ] Test protected endpoint: `GET /auth/me`
- [ ] Create invite: `POST /auth/invites`
- [ ] New user joins: `POST /auth/join-tenant`
- [ ] Set password for new user in Auth0
- [ ] New user login with `POST /auth/login`

---

## API Flow Diagram

```
┌─────────────────────────────────────────────┐
│  Auth0 Console Setup                        │
│  - Create App                               │
│  - Create API (Audience)                    │
│  - Configure URLs                           │
│  - Enable Database Connection               │
└─────────────────┬───────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────┐
│  User Registration                          │
│  POST /auth/register                        │
│  → Creates Tenant + Admin User              │
└─────────────────┬───────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────┐
│  Auth0 User Setup                           │
│  - Set password for user                    │
│  - Verify email                             │
└─────────────────┬───────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────┐
│  User Login                                 │
│  1. Get Auth0 code (Universal Login)        │
│  2. POST /auth/login                        │
│  → Get JWT + User Info                      │
└─────────────────┬───────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────┐
│  Access Protected Endpoints                 │
│  - Include JWT in Authorization header      │
│  - Include x-tenant-id in headers           │
│  - Access tenant resources                  │
└─────────────────────────────────────────────┘
```

This guide covers everything you need to get Auth0 database login working!
