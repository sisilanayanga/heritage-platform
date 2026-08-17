# Auth0 Registration - Updated Flow

## What Changed
You're right - the previous implementation only created a database entry. Now we've integrated **Auth0 Management API** so users are created in **BOTH** Auth0 AND the database immediately.

## New Flow

```
POST /auth/register
    ↓
[1] Check if user exists in DB
[2] Check if user exists in Auth0  ← NEW
[3] Create user in Auth0           ← NEW
[4] Create tenant in DB
[5] Create user in DB with Auth0 ID
    ↓
Return success with Auth0 user_id
    ↓
User gets email from Auth0 to set password
    ↓
User can login immediately!
```

## Setup Required

### 1. Get Auth0 Management API Credentials

**In Auth0 Dashboard:**

1. Applications → APIs → "Auth0 Management API"
2. Go to "Machine to Machine Applications" tab
3. Find your "Heritage Platform API" app and enable it
4. Click on it and grant these permissions:
   - ✅ create:users
   - ✅ read:users
   - ✅ update:users

### 2. Get Credentials

Go to: Applications → Your "Heritage Platform API" app → Settings

Scroll down and copy:
- **Client ID** → `AUTH0_MANAGEMENT_CLIENT_ID`
- **Client Secret** → `AUTH0_MANAGEMENT_CLIENT_SECRET`

### 3. Update `.env`

Add to `apps/api/.env`:

```env
AUTH0_MANAGEMENT_API_URL=https://xxx-xxxxx.us.auth0.com/api/v2
AUTH0_MANAGEMENT_CLIENT_ID=your_m2m_client_id_here
AUTH0_MANAGEMENT_CLIENT_SECRET=your_m2m_client_secret_here
```

Replace `xxx-xxxxx` with your Auth0 domain!

### 4. Restart API

```bash
npm run start:dev
```

## Updated Registration Test

### In Swagger:

1. **POST /auth/register**
2. Enter:
```json
{
  "email": "newuser@example.com",
  "name": "New User",
  "tenantName": "Company Name"
}
```

3. Click Execute

### Expected Response (Now includes Auth0 ID!)
```json
{
  "user": {
    "id": "auth0|5f7a3b2c1a4d5e6f7g8h9i0j",  ← Auth0 ID
    "email": "newuser@example.com",
    "name": "New User",
    "tenantId": "cuid123...",
    "role": "admin"
  },
  "tenant": {
    "id": "cuid123...",
    "name": "Company Name"
  },
  "message": "Tenant created successfully! Set your password in Auth0 to login..."
}
```

## What Happens Next

1. **Auth0 sends email** to the user with password setup link
2. **User sets password** in Auth0
3. **User can login immediately** via `POST /auth/login`

No manual Auth0 user creation needed anymore! ✅

## Join Tenant (Also Updated)

Same thing happens with `POST /auth/join-tenant`:

1. User enters invite code
2. User created in Auth0 automatically
3. User created in DB with correct role
4. User gets Auth0 email to set password
5. User can login!

## Troubleshooting

**"Failed to get Auth0 management token"**
- Check Management API credentials in .env
- Verify the app has Machine-to-Machine grant enabled
- Verify permissions are granted (create:users, read:users, update:users)

**"User already exists in Auth0"**
- User may have already signed up
- They should use `/auth/login` instead of `/auth/register`

**"No email from Auth0"**
- Check Auth0 Email templates are configured
- Go to Auth0 Dashboard → Auth Pipeline → Rules (or Actions)
- Verify "Welcome email" rule is enabled

## Summary

| Step | Before | Now |
|------|--------|-----|
| Registration | DB only | DB + Auth0 |
| User setup | Manual in Auth0 | Auth0 email sent |
| Password | Set in dashboard | Email link |
| Time to login | ~5 mins | ~2 mins |
| UX | Confusing | Seamless |

That's it! Registration now fully integrates with Auth0! 🎉
