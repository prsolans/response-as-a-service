// Salesforce OAuth 2.0 Authentication Service

import { salesforceConfig, getOAuthUrls, buildAuthorizationUrl } from '../config/salesforce';

export interface SalesforceTokens {
  access_token: string;
  refresh_token?: string;
  instance_url: string;
  id: string;
  token_type: string;
  issued_at: string;
  signature: string;
  scope?: string;
}

export interface SalesforceUserInfo {
  id: string;
  email: string;
  name: string;
  organization_id: string;
  username: string;
  display_name: string;
}

export class SalesforceAuthService {
  private static readonly STORAGE_KEYS = {
    TOKENS: 'salesforce_tokens',
    USER_INFO: 'salesforce_user_info',
    CONNECTION_STATUS: 'salesforce_connection_status'
  };

  // Check if user is authenticated
  static isAuthenticated(): boolean {
    const tokens = this.getStoredTokens();
    return !!tokens?.access_token;
  }

  // Get stored tokens from localStorage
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
      localStorage.setItem(this.STORAGE_KEYS.CONNECTION_STATUS, 'connected');
    } catch (error) {
      console.error('Failed to store tokens:', error);
    }
  }

  // Clear stored authentication data
  static clearAuth(): void {
    localStorage.removeItem(this.STORAGE_KEYS.TOKENS);
    localStorage.removeItem(this.STORAGE_KEYS.USER_INFO);
    localStorage.setItem(this.STORAGE_KEYS.CONNECTION_STATUS, 'disconnected');
  }

  // Start OAuth 2.0 Authorization Code flow
  static initiateOAuthFlow(state?: string): void {
    const authUrl = buildAuthorizationUrl(state);

    // Add delay in debug mode to see the URL
    if (salesforceConfig.debug) {
      console.log('🚀 About to redirect to OAuth URL in 3 seconds...');
      console.log('📋 Copy this URL if you want to inspect it:', authUrl);
      setTimeout(() => {
        window.location.href = authUrl;
      }, 3000);
    } else {
      window.location.href = authUrl;
    }
  }

  // Handle OAuth callback and exchange code for tokens
  static async handleOAuthCallback(code: string, state?: string): Promise<SalesforceTokens> {
    const urls = getOAuthUrls(salesforceConfig);

    const tokenData = {
      grant_type: 'authorization_code',
      client_id: salesforceConfig.clientId,
      client_secret: salesforceConfig.clientSecret,
      redirect_uri: salesforceConfig.redirectUri,
      code: code
    };

    const response = await fetch(urls.token, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      },
      body: new URLSearchParams(tokenData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Token exchange failed: ${response.status} ${errorText}`);
    }

    const tokens: SalesforceTokens = await response.json();
    this.storeTokens(tokens);

    return tokens;
  }

  // Refresh access token using refresh token
  static async refreshAccessToken(): Promise<SalesforceTokens> {
    const storedTokens = this.getStoredTokens();
    if (!storedTokens?.refresh_token) {
      throw new Error('No refresh token available');
    }

    const urls = getOAuthUrls(salesforceConfig);

    const refreshData = {
      grant_type: 'refresh_token',
      client_id: salesforceConfig.clientId,
      client_secret: salesforceConfig.clientSecret,
      refresh_token: storedTokens.refresh_token
    };

    const response = await fetch(urls.token, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      },
      body: new URLSearchParams(refreshData)
    });

    if (!response.ok) {
      // If refresh fails, clear auth and require re-login
      this.clearAuth();
      throw new Error(`Token refresh failed: ${response.status}`);
    }

    const newTokens: SalesforceTokens = await response.json();

    // Preserve refresh token if not provided in response
    if (!newTokens.refresh_token && storedTokens.refresh_token) {
      newTokens.refresh_token = storedTokens.refresh_token;
    }

    this.storeTokens(newTokens);
    return newTokens;
  }

  // Get user info from Salesforce
  static async getUserInfo(): Promise<SalesforceUserInfo> {
    const tokens = this.getStoredTokens();
    if (!tokens) {
      throw new Error('No authentication tokens available');
    }

    // Try to get cached user info first
    const cached = localStorage.getItem(this.STORAGE_KEYS.USER_INFO);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (error) {
        // Continue to fetch fresh data if cache is corrupted
      }
    }

    const response = await this.makeAuthenticatedRequest(`${tokens.instance_url}/services/oauth2/userinfo`);
    const userInfo: SalesforceUserInfo = await response.json();

    // Cache user info
    localStorage.setItem(this.STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));

    return userInfo;
  }

  // Make authenticated request with automatic token refresh
  static async makeAuthenticatedRequest(url: string, options: RequestInit = {}): Promise<Response> {
    let tokens = this.getStoredTokens();
    if (!tokens) {
      throw new Error('No authentication tokens available');
    }

    const makeRequest = async (accessToken: string): Promise<Response> => {
      return fetch(url, {
        ...options,
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          ...options.headers
        }
      });
    };

    let response = await makeRequest(tokens.access_token);

    // If unauthorized and we have a refresh token, try to refresh
    if (response.status === 401 && tokens.refresh_token) {
      try {
        const newTokens = await this.refreshAccessToken();
        response = await makeRequest(newTokens.access_token);
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        this.clearAuth();
        throw new Error('Authentication expired. Please log in again.');
      }
    }

    if (!response.ok && response.status === 401) {
      this.clearAuth();
      throw new Error('Authentication failed. Please log in again.');
    }

    return response;
  }

  // Test connection to Salesforce
  static async testConnection(): Promise<{ success: boolean; message: string; userInfo?: SalesforceUserInfo }> {
    try {
      if (!this.isAuthenticated()) {
        return { success: false, message: 'Not authenticated' };
      }

      const userInfo = await this.getUserInfo();
      return {
        success: true,
        message: 'Connected successfully',
        userInfo
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Connection test failed'
      };
    }
  }

  // Logout and revoke tokens
  static async logout(): Promise<void> {
    const tokens = this.getStoredTokens();

    if (tokens?.access_token) {
      try {
        const urls = getOAuthUrls(salesforceConfig);
        await fetch(urls.revoke, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            token: tokens.access_token
          })
        });
      } catch (error) {
        console.error('Failed to revoke token:', error);
      }
    }

    this.clearAuth();
  }

  // Get connection status
  static getConnectionStatus(): 'connected' | 'disconnected' | 'unknown' {
    const status = localStorage.getItem(this.STORAGE_KEYS.CONNECTION_STATUS);
    return (status as 'connected' | 'disconnected') || 'unknown';
  }
}