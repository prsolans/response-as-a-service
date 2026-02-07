// Salesforce External Client App configuration
// Clean implementation for External Client Apps (not Connected Apps)

export interface SalesforceExternalConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  loginUrl: string;
  sandboxUrl: string;
  apiVersion: string;
  isSandbox: boolean;
  debug: boolean;
}

// Validate environment variables for External Client App
const validateExternalConfig = (): SalesforceExternalConfig => {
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
    debug: process.env.REACT_APP_SALESFORCE_DEBUG === 'true'
  };
};

// Export validated configuration
export const salesforceConfig = validateExternalConfig();

// OAuth endpoints for External Client Apps
export const getOAuthEndpoints = (config: SalesforceExternalConfig) => {
  const baseUrl = config.isSandbox ? 'https://test.salesforce.com' : config.loginUrl;

  return {
    authorize: `${baseUrl}/services/oauth2/authorize`,
    token: `${baseUrl}/services/oauth2/token`,
    revoke: `${baseUrl}/services/oauth2/revoke`,
    userinfo: `${baseUrl}/services/oauth2/userinfo`
  };
};

// Required OAuth scopes for External Client Apps
export const OAUTH_SCOPES = [
  'api',           // Access REST API
  'refresh_token', // Get refresh tokens
  'web'           // Access web-based resources
];

// PKCE helper functions
const generateCodeVerifier = (): string => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  let result = '';
  for (let i = 0; i < array.length; i++) {
    result += String.fromCharCode(array[i]);
  }
  return btoa(result)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
};

const generateCodeChallenge = async (verifier: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const digestArray = new Uint8Array(digest);
  let result = '';
  for (let i = 0; i < digestArray.length; i++) {
    result += String.fromCharCode(digestArray[i]);
  }
  return btoa(result)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
};

// Build OAuth authorization URL for External Client Apps with PKCE
export const buildOAuthUrl = async (state?: string): Promise<{ authUrl: string; codeVerifier: string }> => {
  const config = salesforceConfig;
  const endpoints = getOAuthEndpoints(config);

  // Generate PKCE parameters
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = await generateCodeChallenge(codeVerifier);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: OAUTH_SCOPES.join(' '),
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    ...(state && { state })
  });

  const authUrl = `${endpoints.authorize}?${params.toString()}`;

  if (config.debug) {
    console.log('🔗 External Client App OAuth URL with PKCE:', {
      baseUrl: endpoints.authorize,
      clientId: config.clientId,
      redirectUri: config.redirectUri,
      scopes: OAUTH_SCOPES.join(' '),
      codeChallenge: codeChallenge.substring(0, 10) + '...',
      fullUrl: authUrl
    });
  }

  return { authUrl, codeVerifier };
};

// Development mode helper
export const isDevelopment = process.env.NODE_ENV === 'development';

// Log configuration (without secrets)
if (isDevelopment && salesforceConfig.debug) {
  console.log('🚀 Salesforce External Client App Config:', {
    loginUrl: salesforceConfig.loginUrl,
    apiVersion: salesforceConfig.apiVersion,
    isSandbox: salesforceConfig.isSandbox,
    redirectUri: salesforceConfig.redirectUri,
    hasClientId: !!salesforceConfig.clientId,
    hasClientSecret: !!salesforceConfig.clientSecret,
    clientIdLength: salesforceConfig.clientId?.length
  });
}