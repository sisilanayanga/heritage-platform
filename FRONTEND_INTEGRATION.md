# Frontend Integration Quick Reference

## Installation

```bash
npm install @auth0/auth0-spa-js axios
```

## Setup Auth0 Client

```typescript
import { Auth0Client } from '@auth0/auth0-spa-js';

const auth0Client = new Auth0Client({
  domain: 'your-tenant.auth0.com',
  clientId: 'your_client_id',
  authorizationParams: {
    redirect_uri: window.location.origin + '/callback',
    audience: 'https://heritage-api.example.com',
  },
});

const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api',
});
```

## Login Flow

```typescript
// 1. Redirect to Auth0 login
async function startLogin() {
  await auth0Client.loginWithPopup();
}

// 2. Handle callback
async function handleLoginCallback() {
  const code = new URLSearchParams(window.location.search).get('code');
  
  try {
    // Exchange code for JWT
    const response = await apiClient.post('/auth/login', { code }, {
      headers: {
        'x-redirect-uri': window.location.origin + '/callback'
      }
    });

    const { jwt, user } = response.data;

    // Store in localStorage
    localStorage.setItem('jwt', jwt);
    localStorage.setItem('tenantId', user.tenantId);
    localStorage.setItem('user', JSON.stringify(user));

    // Configure API client
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${jwt}`;
    apiClient.defaults.headers.common['x-tenant-id'] = user.tenantId;

    // Redirect to dashboard
    window.location.href = '/dashboard';
  } catch (error) {
    console.error('Login failed:', error.response?.data);
  }
}
```

## Registration Flow

```typescript
async function registerTenant(formData: {
  email: string;
  name: string;
  tenantName: string;
}) {
  try {
    const response = await apiClient.post('/auth/register', formData);
    
    // After registration, redirect to Auth0 login
    await auth0Client.loginWithPopup();
    
    // Handle callback (same as login flow above)
    await handleLoginCallback();
  } catch (error) {
    console.error('Registration failed:', error.response?.data);
  }
}
```

## Join Tenant via Invite

```typescript
async function joinTenant(formData: {
  email: string;
  name: string;
  inviteCode: string;
}) {
  try {
    const response = await apiClient.post('/auth/join-tenant', formData);
    
    // After joining, redirect to Auth0 login
    await auth0Client.loginWithPopup();
    
    // Handle callback (same as login flow)
    await handleLoginCallback();
  } catch (error) {
    if (error.response?.status === 400) {
      console.error('Invalid or expired invite code');
    }
  }
}
```

## Create Invite (Admin Only)

```typescript
async function createInvite(email: string, role: string = 'member') {
  try {
    const response = await apiClient.post('/auth/invites', { email, role });
    
    const { invite } = response.data;
    
    // Share this code with the user
    console.log('Invite code:', invite.code);
    
    // Can copy to clipboard or show in UI
    return invite.code;
  } catch (error) {
    console.error('Failed to create invite:', error.response?.data);
  }
}
```

## Get Current User

```typescript
async function getCurrentUser() {
  try {
    const response = await apiClient.get('/auth/me');
    return response.data;
  } catch (error) {
    console.error('Failed to fetch user:', error.response?.data);
  }
}
```

## List Tenant Users

```typescript
async function listTenantUsers() {
  try {
    const response = await apiClient.get('/auth');
    return response.data; // Array of users
  } catch (error) {
    console.error('Failed to fetch users:', error.response?.data);
  }
}
```

## Logout

```typescript
async function logout() {
  // Clear local storage
  localStorage.removeItem('jwt');
  localStorage.removeItem('tenantId');
  localStorage.removeItem('user');

  // Clear API client headers
  apiClient.defaults.headers.common['Authorization'] = '';
  apiClient.defaults.headers.common['x-tenant-id'] = '';

  // Logout from Auth0
  await auth0Client.logout({
    logoutParams: {
      returnTo: window.location.origin,
    },
  });
}
```

## Protected API Calls

```typescript
async function fetchFamilyTree(personId: string) {
  try {
    const response = await apiClient.get(`/people/${personId}/family-tree`);
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      // JWT expired - redirect to login
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      // Tenant mismatch - unauthorized access
      console.error('Access denied to this tenant');
    }
  }
}
```

## Error Handling

```typescript
const handleApiError = (error: any) => {
  const status = error.response?.status;
  const data = error.response?.data;

  switch (status) {
    case 400:
      console.error('Bad request:', data.message);
      break;
    case 401:
      console.error('Unauthorized - please login');
      window.location.href = '/login';
      break;
    case 403:
      console.error('Forbidden - tenant mismatch');
      break;
    case 404:
      console.error('Not found:', data.message);
      break;
    case 409:
      console.error('Conflict:', data.message);
      break;
    default:
      console.error('API error:', data.message);
  }
};
```

## Token Refresh Strategy

Since JWT expires in 7 days, you can either:

**Option 1: Prompt re-login on expiration**
```typescript
// Check if token is about to expire
function isTokenExpiring() {
  const jwt = localStorage.getItem('jwt');
  const decoded = JSON.parse(atob(jwt.split('.')[1]));
  const expiresIn = decoded.exp * 1000 - Date.now();
  return expiresIn < 60 * 60 * 1000; // Less than 1 hour
}

// Prompt user to re-login
if (isTokenExpiring()) {
  console.log('Session expiring soon, please log in again');
}
```

**Option 2: Use Auth0 refresh tokens (Advanced)**
```typescript
// Get refresh token from Auth0
const refreshToken = await auth0Client.getIdTokenClaims().refresh_token;

// Exchange for new JWT when expired
async function refreshJWT() {
  const response = await apiClient.post('/auth/refresh', { refreshToken });
  localStorage.setItem('jwt', response.data.jwt);
  apiClient.defaults.headers.common['Authorization'] = `Bearer ${response.data.jwt}`;
}
```

## Common Issues

| Issue | Solution |
|-------|----------|
| "User not found" on login | User needs to register first via `/auth/register` |
| "Invalid invite code" | Code expired (7 days) or doesn't exist - admin needs to create new one |
| "Tenant mismatch" | Wrong tenant ID in header - check localStorage['tenantId'] |
| "JWT expired" | User needs to login again - redirect to login page |
| "x-tenant-id header missing" | Ensure header is set in all protected requests |

## Environment Variables (.env.local)

```
VITE_API_URL=http://localhost:3000/api
VITE_AUTH0_DOMAIN=your-tenant.auth0.com
VITE_AUTH0_CLIENT_ID=your_client_id
VITE_AUTH0_AUDIENCE=https://heritage-api.example.com
```

## Example React Hook

```typescript
import { useEffect, useState } from 'react';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const jwt = localStorage.getItem('jwt');
      const userData = localStorage.getItem('user');
      
      if (jwt && userData) {
        setUser(JSON.parse(userData));
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const login = async (code: string) => {
    const response = await apiClient.post('/auth/login', { code }, {
      headers: { 'x-redirect-uri': window.location.origin }
    });
    setUser(response.data.user);
    localStorage.setItem('jwt', response.data.jwt);
    localStorage.setItem('tenantId', response.data.user.tenantId);
    return response.data.user;
  };

  const logout = async () => {
    localStorage.clear();
    setUser(null);
  };

  return { user, loading, error, login, logout };
}
```
