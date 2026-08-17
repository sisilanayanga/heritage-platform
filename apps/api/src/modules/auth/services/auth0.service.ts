import { Injectable, UnauthorizedException } from "@nestjs/common";
import axios, { AxiosError } from "axios";
import { authOConstants } from "../constants";

export interface Auth0Tokens {
  access_token: string;
  id_token: string;
  expires_in: number;
  token_type: string;
}

export interface Auth0User {
  sub: string;
  email: string;
  email_verified: boolean;
  name: string;
  picture?: string;
  updated_at: string;
}

@Injectable()
export class Auth0Service {
  // private auth0Domain = process.env.AUTH0_DOMAIN;
  // private auth0ClientId = process.env.AUTH0_CLIENT_ID;
  // private auth0ClientSecret = process.env.AUTH0_CLIENT_SECRET;
  private auth0Audience = process.env.AUTH0_AUDIENCE;

  async exchangeCodeForTokens(
    code: string,
    redirectUri: string,
  ): Promise<Auth0Tokens> {
    try {
      const response = await axios.post(
        `https://${authOConstants.AUTH0_DOMAIN}/oauth/token`,
        {
          client_id: authOConstants.AUTH0_CLIENT_ID,
          client_secret: authOConstants.AUTH0_CLIENT_SECRET,
          audience: authOConstants.AUTH0_AUDIENCE,
          grant_type: "authorization_code",
          code,
          redirect_uri: redirectUri,
        },
      );

      return response.data;
    } catch (err) {
      const error = err as AxiosError;
      console.error("Auth0 token exchange failed:", error.response?.data || error.message);
      throw new UnauthorizedException("Failed to authenticate with Auth0");
    }
  }

  async getUserInfo(accessToken: string): Promise<Auth0User> {
    try {
      const response = await axios.get(
        `https://${authOConstants.AUTH0_DOMAIN}/userinfo`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      return response.data;
    } catch (err) {
      const error = err as AxiosError;
      console.error("Auth0 userinfo failed:", error.response?.data || error.message);
      throw new UnauthorizedException("Failed to retrieve user info from Auth0");
    }
  }
}

