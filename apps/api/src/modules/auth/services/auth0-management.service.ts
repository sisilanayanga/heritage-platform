import { Injectable, UnauthorizedException, ConflictException } from "@nestjs/common";
import axios from "axios";
import { authOConstants, authOManagementConstants } from "../constants";

export interface Auth0UserCreateRequest {
  email: string;
  password: string;
  username?: string;
  user_metadata?: Record<string, any>;
  connection: string;
}

export interface Auth0UserResponse {
  user_id: string;
  email: string;
  email_verified: boolean;
  username?: string;
}

@Injectable()
export class Auth0ManagementService {
  // private managementUrl = process.env.AUTH0_MANAGEMENT_API_URL;
  // private clientId = process.env.AUTH0_MANAGEMENT_CLIENT_ID;
  // private clientSecret = process.env.AUTH0_MANAGEMENT_CLIENT_SECRET;
  private accessToken: string | null = null;
  private tokenExpiry: number | null = null;

  async createUser(
    email: string,
    name: string,
    password: string,
  ): Promise<Auth0UserResponse> {
    try {
      const token = await this.getManagementToken();

      const userData: Auth0UserCreateRequest = {
        email,
        password,
        connection: "Username-Password-Authentication",
        user_metadata: {
          name,
        },
      };

      const response = await axios.post(
        `${authOManagementConstants.AUTH0_MANAGEMENT_API_URL}/users`,
        userData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      return {
        user_id: response.data.user_id,
        email: response.data.email,
        email_verified: response.data.email_verified || false,
        username: response.data.username,
      };
    } catch (error: any) {
      if (error.response?.status === 409) {
        throw new ConflictException(
          "User already exists in Auth0. They may have already signed up.",
        );
      }
      console.error("Auth0 user creation failed:", error.response?.data || error.message);
      throw new UnauthorizedException("Failed to create user in Auth0");
    }
  }

  async getUserByEmail(email: string): Promise<Auth0UserResponse | null> {
    try {
      const token = await this.getManagementToken();
      const response = await axios.get(
        `${authOManagementConstants.AUTH0_MANAGEMENT_API_URL}/users-by-email?email=${email}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data && response.data.length > 0) {
        return {
          user_id: response.data[0].user_id,
          email: response.data[0].email,
          email_verified: response.data[0].email_verified,
          username: response.data[0].username,
        };
      }

      return null;
    } catch (error: any) {
      // User not found is not an error
      if (error.response?.status === 404) {
        return null;
      }
      console.error("Auth0 user lookup failed:", error.response?.data || error.message);
      throw new UnauthorizedException("Failed to lookup user in Auth0");
    }
  }

  async deleteUser(userId: string): Promise<void> {
    try {
      const token = await this.getManagementToken();

      await axios.delete(`${authOManagementConstants.AUTH0_MANAGEMENT_API_URL}/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error: any) {
      console.error("Auth0 user deletion failed:", error.response?.data || error.message);
      throw new UnauthorizedException("Failed to delete user from Auth0");
    }
  }

  private async getManagementToken(): Promise<string> {
    // Return cached token if still valid
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }
    try {
  
      const response = await axios.post(
        `https://${authOConstants.AUTH0_DOMAIN}/oauth/token`,
        {
          client_id: authOManagementConstants.AUTH0_MANAGEMENT_CLIENT_ID,
          client_secret: authOManagementConstants.AUTH0_MANAGEMENT_CLIENT_SECRET,
          audience: `${authOManagementConstants.AUTH0_MANAGEMENT_API_URL}/`,
          grant_type: "client_credentials",
        },
      );

      console.log("Token received successfully");
      this.accessToken = response.data.access_token;
      // Cache token for 23 hours (tokens expire in 24 hours)
      this.tokenExpiry = Date.now() + 23 * 60 * 60 * 1000;

      return response.data.access_token;
    } catch (error: any) {
      console.error(
        "Auth0 management token failed:",
        error.response?.data || error.message,
      );
      console.error("Full error:", error);
      throw new UnauthorizedException(
        "Failed to get Auth0 management token. Check your credentials.",
      );
    }
  }
}
