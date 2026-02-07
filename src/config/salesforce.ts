// Salesforce configuration from environment variables

export interface SalesforceEnvironmentConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  loginUrl: string;
  sandboxUrl: string;
  apiVersion: string;
  isSandbox: boolean;
  debug: boolean;
  username?: string;
  securityToken?: string;
}

// Validate that required environment variables are present
const validateEnvironmentConfig = (): SalesforceEnvironmentConfig => {
  const required = [
    'REACT_APP_SALESFORCE_CLIENT_ID',
    'REACT_APP_SALESFORCE_CLIENT_SECRET',
    'REACT_APP_SALESFORCE_REDIRECT_URI',
    'REACT_APP_SALESFORCE_LOGIN_URL',
    'REACT_APP_SALESFORCE_API_VERSION'
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required Salesforce environment variables: ${missing.join(', ')}`);
  }

  return {
    clientId: process.env.REACT_APP_SALESFORCE_CLIENT_ID!,
    clientSecret: process.env.REACT_APP_SALESFORCE_CLIENT_SECRET!,
    redirectUri: process.env.REACT_APP_SALESFORCE_REDIRECT_URI!,
    loginUrl: process.env.REACT_APP_SALESFORCE_LOGIN_URL!,
    sandboxUrl: process.env.REACT_APP_SALESFORCE_SANDBOX_URL || 'https://test.salesforce.com',
    apiVersion: process.env.REACT_APP_SALESFORCE_API_VERSION!,
    isSandbox: process.env.REACT_APP_SALESFORCE_SANDBOX === 'true',
    debug: process.env.REACT_APP_SALESFORCE_DEBUG === 'true',
    username: process.env.REACT_APP_SALESFORCE_USERNAME,
    securityToken: process.env.REACT_APP_SALESFORCE_SECURITY_TOKEN
  };
};

// Export the validated configuration
export const salesforceConfig = validateEnvironmentConfig();

// OAuth URLs
export const getOAuthUrls = (config: SalesforceEnvironmentConfig) => {
  const baseUrl = config.isSandbox ? config.sandboxUrl : config.loginUrl;

  return {
    authorize: `${baseUrl}/services/oauth2/authorize`,
    token: `${baseUrl}/services/oauth2/token`,
    revoke: `${baseUrl}/services/oauth2/revoke`
  };
};

// OAuth scopes needed for the integration
export const REQUIRED_SCOPES = [
  'api',           // Access REST API
  'refresh_token', // Get refresh tokens
  'web'           // Access web-based resources
];

// Build authorization URL for OAuth flow
export const buildAuthorizationUrl = (state?: string): string => {
  const config = salesforceConfig;
  const urls = getOAuthUrls(config);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: REQUIRED_SCOPES.join(' '),
    ...(state && { state })
  });

  const authUrl = `${urls.authorize}?${params.toString()}`;

  if (config.debug) {
    console.log('OAuth Authorization URL:', {
      baseUrl: urls.authorize,
      isSandbox: config.isSandbox,
      clientId: config.clientId,
      redirectUri: config.redirectUri,
      scopes: REQUIRED_SCOPES.join(' '),
      fullUrl: authUrl
    });
  }

  return authUrl;
};

// Helper to check if we're in development mode
export const isDevelopment = process.env.NODE_ENV === 'development';

// Default configuration for development
export const defaultDevConfig = {
  ...salesforceConfig,
  isSandbox: true,
  debug: true
};

// Log configuration in development (without sensitive data)
if (isDevelopment && salesforceConfig.debug) {
  console.log('Salesforce Configuration:', {
    loginUrl: salesforceConfig.loginUrl,
    apiVersion: salesforceConfig.apiVersion,
    isSandbox: salesforceConfig.isSandbox,
    redirectUri: salesforceConfig.redirectUri,
    hasClientId: !!salesforceConfig.clientId,
    hasClientSecret: !!salesforceConfig.clientSecret
  });
}