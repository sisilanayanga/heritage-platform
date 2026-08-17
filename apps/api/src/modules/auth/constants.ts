const requiredEnvVars = {
  JWT_SECRET: 'JWTAccessTokenSecret',
  JWT_REFRESH_SECRET: 'JWTRefreshTokenSecret',
  JWT_ACCESS_TOKEN_EXPIRATION: 'JWTAccessTokenExpiration',
  JWT_REFRESH_TOKEN_EXPIRATION: 'JWTRefreshTokenExpiration',
  AUTH0_DOMAIN: 'AUTH0_DOMAIN',
  AUTH0_CLIENT_ID: 'AUTH0_CLIENT_ID',
  AUTH0_CLIENT_SECRET: 'AUTH0_CLIENT_SECRET',
  AUTH0_AUDIENCE: 'AUTH0_AUDIENCE',
  AUTH0_MANAGEMENT_API_URL: 'AUTH0_MANAGEMENT_API_URL',
  AUTH0_MANAGEMENT_CLIENT_ID: 'AUTH0_MANAGEMENT_CLIENT_ID',
  AUTH0_MANAGEMENT_CLIENT_SECRET: 'AUTH0_MANAGEMENT_CLIENT_SECRET',
};

const missingVars = Object.entries(requiredEnvVars)
  .filter(([_, envKey]) => !process.env[envKey])
  .map(([_, envKey]) => envKey);

if (missingVars.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingVars.join(', ')}\n` +
    `Please check your .env file or environment configuration.`
  );
}

export const jwtConstants = {
  JWT_SECRET: process.env.JWTAccessTokenSecret!,
  JWT_REFRESH_SECRET: process.env.JWTRefreshTokenSecret!,
  JWT_ACCESS_TOKEN_EXPIRATION: process.env.JWTAccessTokenExpiration!,
  JWT_REFRESH_TOKEN_EXPIRATION: process.env.JWTRefreshTokenExpiration!,
};

export const authOConstants = {
  AUTH0_DOMAIN: process.env.AUTH0_DOMAIN!,
  AUTH0_CLIENT_ID: process.env.AUTH0_CLIENT_ID!,
  AUTH0_CLIENT_SECRET: process.env.AUTH0_CLIENT_SECRET!,
  AUTH0_AUDIENCE: process.env.AUTH0_AUDIENCE!,
};

export const authOManagementConstants = {
  AUTH0_MANAGEMENT_API_URL: process.env.AUTH0_MANAGEMENT_API_URL!,
  AUTH0_MANAGEMENT_CLIENT_ID: process.env.AUTH0_MANAGEMENT_CLIENT_ID!,
  AUTH0_MANAGEMENT_CLIENT_SECRET: process.env.AUTH0_MANAGEMENT_CLIENT_SECRET!,
};