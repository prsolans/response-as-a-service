// Salesforce External Client App Authentication Service
// Clean implementation specifically for External Client Apps

import { salesforceConfig, getOAuthEndpoints, buildOAuthUrl } from '../config/salesforceExternal';

export interface SalesforceTokens {
  access_token: string;
  refresh_token?: string;
  instance_url: string;
  id: string;
  token_type: string;
  issued_at: string;
  signature: string;
}

export interface SalesforceUserInfo {
  id: string;
  username: string;
  email: string;
  display_name: string;
  organization_id: string;
}

export class SalesforceExternalAuth {
  private static readonly STORAGE_KEYS = {
    TOKENS: 'sf_external_tokens',
    USER_INFO: 'sf_external_user',
    STATUS: 'sf_external_status',
    CODE_VERIFIER: 'sf_external_code_verifier'
  };

  // Check if user is authenticated
  static isAuthenticated(): boolean {
    const tokens = this.getStoredTokens();
    return !!tokens?.access_token;
  }

  // Get stored tokens
  static getStoredTokens(): SalesforceTokens | null {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEYS.TOKENS);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Failed to parse stored tokens:', error);
      return null;
    }
  }

  // Store tokens securely
  static storeTokens(tokens: SalesforceTokens): void {
    try {
      localStorage.setItem(this.STORAGE_KEYS.TOKENS, JSON.stringify(tokens));
      localStorage.setItem(this.STORAGE_KEYS.STATUS, 'connected');
    } catch (error) {
      console.error('Failed to store tokens:', error);
    }
  }

  // Clear stored data
  static clearStorage(): void {
    localStorage.removeItem(this.STORAGE_KEYS.TOKENS);
    localStorage.removeItem(this.STORAGE_KEYS.USER_INFO);
    localStorage.removeItem(this.STORAGE_KEYS.CODE_VERIFIER);
    localStorage.setItem(this.STORAGE_KEYS.STATUS, 'disconnected');
  }

  // Start OAuth flow for External Client App with PKCE
  static async initiateOAuth(state?: string): Promise<void> {
    try {
      const { authUrl, codeVerifier } = await buildOAuthUrl(state);

      // Store code verifier for the callback
      localStorage.setItem(this.STORAGE_KEYS.CODE_VERIFIER, codeVerifier);

      if (salesforceConfig.debug) {
        console.log('🚀 Redirecting to External Client App OAuth with PKCE in 2 seconds...');
        console.log('📋 OAuth URL:', authUrl);
        console.log('🔐 Code verifier stored for callback');
        setTimeout(() => {
          window.location.href = authUrl;
        }, 2000);
      } else {
        window.location.href = authUrl;
      }
    } catch (error) {
      console.error('Failed to initiate OAuth flow:', error);
    }
  }

  // Handle OAuth callback and exchange code for tokens with PKCE
  static async handleOAuthCallback(code: string, state?: string): Promise<SalesforceTokens> {
    const endpoints = getOAuthEndpoints(salesforceConfig);

    // Retrieve the stored code verifier
    const codeVerifier = localStorage.getItem(this.STORAGE_KEYS.CODE_VERIFIER);
    if (!codeVerifier) {
      throw new Error('Code verifier not found. Please restart the OAuth flow.');
    }

    const tokenData = {
      grant_type: 'authorization_code',
      client_id: salesforceConfig.clientId,
      client_secret: salesforceConfig.clientSecret,
      redirect_uri: salesforceConfig.redirectUri,
      code: code,
      code_verifier: codeVerifier
    };

    // Use proxied endpoint to avoid CORS issues
    const tokenEndpoint = `/services/oauth2/token`;

    if (salesforceConfig.debug) {
      console.log('🔄 Exchanging authorization code for tokens...');
      console.log('📤 Token request to:', tokenEndpoint, '(proxied)');
    }

    try {
      const response = await fetch(tokenEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: new URLSearchParams(tokenData).toString()
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Token exchange failed: ${response.status} - ${errorText}`);
      }

      const tokens: SalesforceTokens = await response.json();

      if (salesforceConfig.debug) {
        console.log('✅ Token exchange successful');
        console.log('🏢 Instance URL:', tokens.instance_url);
      }

      // Store tokens
      this.storeTokens(tokens);

      // Clean up code verifier
      localStorage.removeItem(this.STORAGE_KEYS.CODE_VERIFIER);

      return tokens;
    } catch (error) {
      console.error('❌ Token exchange failed:', error);
      throw error;
    }
  }

  // Get user information
  static async getUserInfo(): Promise<SalesforceUserInfo> {
    const tokens = this.getStoredTokens();
    if (!tokens) {
      throw new Error('No access token available');
    }

    // Use proxied endpoint to avoid CORS issues
    const userinfoEndpoint = `/services/oauth2/userinfo`;

    try {
      const response = await fetch(userinfoEndpoint, {
        headers: {
          'Authorization': `Bearer ${tokens.access_token}`,
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`User info request failed: ${response.status}`);
      }

      const userInfo: SalesforceUserInfo = await response.json();

      // Store user info
      localStorage.setItem(this.STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));

      return userInfo;
    } catch (error) {
      console.error('Failed to get user info:', error);
      throw error;
    }
  }

  // Test connection
  static async testConnection(): Promise<{ success: boolean; userInfo?: SalesforceUserInfo; error?: string }> {
    try {
      const userInfo = await this.getUserInfo();
      return { success: true, userInfo };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Logout and revoke tokens
  static async logout(): Promise<void> {
    const tokens = this.getStoredTokens();

    if (tokens?.refresh_token) {
      try {
        // Use proxied endpoint to avoid CORS issues
        const revokeEndpoint = `/services/oauth2/revoke`;

        await fetch(revokeEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            token: tokens.refresh_token
          }).toString()
        });

        if (salesforceConfig.debug) {
          console.log('✅ Tokens revoked successfully');
        }
      } catch (error) {
        console.error('Failed to revoke tokens:', error);
      }
    }

    this.clearStorage();
  }

  // Refresh access token
  static async refreshToken(): Promise<SalesforceTokens | null> {
    const tokens = this.getStoredTokens();

    if (!tokens?.refresh_token) {
      return null;
    }

    // Use proxied endpoint to avoid CORS issues
    const tokenEndpoint = `/services/oauth2/token`;

    try {
      const response = await fetch(tokenEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: tokens.refresh_token,
          client_id: salesforceConfig.clientId,
          client_secret: salesforceConfig.clientSecret
        }).toString()
      });

      if (!response.ok) {
        throw new Error(`Token refresh failed: ${response.status}`);
      }

      const newTokens: SalesforceTokens = await response.json();

      // Preserve refresh token if not provided in response
      if (!newTokens.refresh_token && tokens.refresh_token) {
        newTokens.refresh_token = tokens.refresh_token;
      }

      this.storeTokens(newTokens);
      return newTokens;
    } catch (error) {
      console.error('Token refresh failed:', error);
      this.clearStorage();
      return null;
    }
  }
}