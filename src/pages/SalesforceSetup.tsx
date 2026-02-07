import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  Database,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Settings,
  Key,
  Shield,
  RefreshCw
} from 'lucide-react';
import { SalesforceExternalAuth } from '../services/salesforceExternalAuth';
import { SalesforceAPI } from '../services/salesforceAPI';
import { salesforceConfig } from '../config/salesforceExternal';

interface ConnectionStatus {
  isAuthenticated: boolean;
  userInfo?: any;
  orgInfo?: any;
  lastTested?: Date;
  error?: string;
}

export const SalesforceSetup: React.FC = () => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isAuthenticated: false
  });
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [showConfig, setShowConfig] = useState(false);

  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      const isAuth = SalesforceExternalAuth.isAuthenticated();
      setConnectionStatus(prev => ({ ...prev, isAuthenticated: isAuth }));

      if (isAuth) {
        // Test the connection and get user info
        const connectionTest = await SalesforceExternalAuth.testConnection();
        if (connectionTest.success && connectionTest.userInfo) {
          // Get org info
          const api = new SalesforceAPI();
          const apiTest = await api.testConnection();

          setConnectionStatus({
            isAuthenticated: true,
            userInfo: connectionTest.userInfo,
            orgInfo: apiTest.orgInfo,
            lastTested: new Date()
          });
        } else {
          setConnectionStatus({
            isAuthenticated: false,
            error: connectionTest.error
          });
        }
      }
    } catch (error) {
      setConnectionStatus({
        isAuthenticated: false,
        error: error instanceof Error ? error.message : 'Connection check failed'
      });
    }
  };

  const handleConnect = async () => {
    const state = `connect_${Date.now()}`;
    await SalesforceExternalAuth.initiateOAuth(state);
  };

  const handleDisconnect = async () => {
    try {
      await SalesforceExternalAuth.logout();
      setConnectionStatus({ isAuthenticated: false });
    } catch (error) {
      console.error('Disconnect failed:', error);
    }
  };

  const testConnection = async () => {
    setIsTestingConnection(true);
    try {
      await checkConnectionStatus();
    } finally {
      setIsTestingConnection(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <Database className="h-8 w-8 text-blue-600" />
          Salesforce Integration Setup
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Connect your Salesforce org to enable real-time alert generation from CRM data.
        </p>
      </div>

      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Connection Status</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={testConnection}
              disabled={isTestingConnection}
              icon={<RefreshCw className={`h-4 w-4 ${isTestingConnection ? 'animate-spin' : ''}`} />}
            >
              Test Connection
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center space-x-3">
                {connectionStatus.isAuthenticated ? (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                ) : (
                  <AlertCircle className="h-6 w-6 text-orange-600" />
                )}
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {connectionStatus.isAuthenticated ? 'Connected' : 'Not Connected'}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {connectionStatus.isAuthenticated
                      ? `Connected to ${connectionStatus.orgInfo?.Name || 'Salesforce'}`
                      : 'Click "Connect to Salesforce" to authenticate'
                    }
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                {connectionStatus.isAuthenticated ? (
                  <Button variant="secondary" onClick={handleDisconnect}>
                    Disconnect
                  </Button>
                ) : (
                  <Button onClick={handleConnect}>
                    Connect to Salesforce
                  </Button>
                )}
              </div>
            </div>

            {connectionStatus.error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <p className="text-red-800 dark:text-red-200">
                    {connectionStatus.error}
                  </p>
                </div>
              </div>
            )}

            {connectionStatus.userInfo && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">User Information</h4>
                  <div className="text-sm space-y-1">
                    <p><span className="text-gray-600 dark:text-gray-400">Name:</span> {connectionStatus.userInfo.display_name}</p>
                    <p><span className="text-gray-600 dark:text-gray-400">Email:</span> {connectionStatus.userInfo.email}</p>
                    <p><span className="text-gray-600 dark:text-gray-400">Username:</span> {connectionStatus.userInfo.username}</p>
                  </div>
                </div>

                {connectionStatus.orgInfo && (
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">Organization Information</h4>
                    <div className="text-sm space-y-1">
                      <p><span className="text-gray-600 dark:text-gray-400">Org Name:</span> {connectionStatus.orgInfo.Name}</p>
                      <p><span className="text-gray-600 dark:text-gray-400">Type:</span> {connectionStatus.orgInfo.OrganizationType}</p>
                      <p><span className="text-gray-600 dark:text-gray-400">Instance:</span> {connectionStatus.orgInfo.InstanceName}</p>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-600 dark:text-gray-400">Environment:</span>
                        <Badge variant={connectionStatus.orgInfo.IsSandbox ? "warning" : "success"}>
                          {connectionStatus.orgInfo.IsSandbox ? 'Sandbox' : 'Production'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {connectionStatus.lastTested && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Last tested: {connectionStatus.lastTested.toLocaleString()}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Setup Instructions</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowConfig(!showConfig)}
              icon={<Settings className="h-4 w-4" />}
            >
              {showConfig ? 'Hide' : 'Show'} Configuration
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                1. Create a Connected App in Salesforce
              </h3>
              <div className="space-y-3 text-sm">
                <p>Follow these steps to set up the Salesforce Connected App:</p>
                <ol className="list-decimal list-inside space-y-2 ml-4">
                  <li>Go to Setup → App Manager in your Salesforce org</li>
                  <li>Click "New Connected App"</li>
                  <li>Fill in basic information (App Name, API Name, Contact Email)</li>
                  <li>Enable OAuth Settings with these configurations:</li>
                </ol>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg ml-8">
                  <ul className="space-y-1">
                    <li><strong>Callback URL:</strong> <code className="text-blue-600">{salesforceConfig.redirectUri}</code></li>
                    <li><strong>Selected Scopes:</strong> Access and manage your data (api), Perform requests on your behalf at any time (refresh_token), Access the identity URL service (web)</li>
                    <li><strong>Require Secret for Web Server Flow:</strong> Enabled</li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                2. Configure OAuth Policies
              </h3>
              <div className="space-y-3 text-sm">
                <p>After creating the Connected App:</p>
                <ol className="list-decimal list-inside space-y-2 ml-4">
                  <li>Click "Manage" on your Connected App</li>
                  <li>Set "Permitted Users" to "All users may self-authorize" (for development)</li>
                  <li>Set "IP Relaxation" to "Relax IP restrictions" (for development)</li>
                  <li>Save the configuration</li>
                </ol>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                3. Get Your Credentials
              </h3>
              <div className="space-y-3 text-sm">
                <p>Copy these values from your Connected App:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li><strong>Consumer Key</strong> → Use as REACT_APP_SALESFORCE_CLIENT_ID</li>
                  <li><strong>Consumer Secret</strong> → Use as REACT_APP_SALESFORCE_CLIENT_SECRET</li>
                </ul>
              </div>
            </div>

            {showConfig && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  4. Environment Configuration
                </h3>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Current configuration (edit .env.local file):
                  </p>
                  <div className="font-mono text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span>REACT_APP_SALESFORCE_CLIENT_ID</span>
                      <Badge variant={salesforceConfig.clientId ? 'success' : 'danger'}>
                        {salesforceConfig.clientId ? 'Set' : 'Missing'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>REACT_APP_SALESFORCE_CLIENT_SECRET</span>
                      <Badge variant={salesforceConfig.clientSecret ? 'success' : 'danger'}>
                        {salesforceConfig.clientSecret ? 'Set' : 'Missing'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>REACT_APP_SALESFORCE_SANDBOX</span>
                      <Badge variant={salesforceConfig.isSandbox ? 'warning' : 'info'}>
                        {salesforceConfig.isSandbox ? 'Sandbox' : 'Production'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-start space-x-3">
                <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-100">
                    Security Best Practices
                  </h4>
                  <ul className="text-sm text-blue-700 dark:text-blue-300 mt-2 space-y-1">
                    <li>• Use a dedicated integration user with minimal permissions</li>
                    <li>• Restrict IP addresses in production Connected App settings</li>
                    <li>• Enable session security policies and timeout settings</li>
                    <li>• Regularly rotate the Consumer Secret</li>
                    <li>• Monitor API usage in Salesforce Setup → API Usage</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="secondary"
              className="p-6 h-auto flex-col"
              onClick={() => window.open('https://help.salesforce.com/s/articleView?id=sf.connected_app_create.htm', '_blank')}
              icon={<ExternalLink className="h-6 w-6 mb-2" />}
            >
              <span className="font-medium">Salesforce Documentation</span>
              <span className="text-sm opacity-75">Connected App Setup Guide</span>
            </Button>

            <Button
              variant="secondary"
              className="p-6 h-auto flex-col"
              onClick={() => window.open(`${salesforceConfig.isSandbox ? salesforceConfig.sandboxUrl : salesforceConfig.loginUrl}/lightning/setup/ConnectedApplication/home`, '_blank')}
              icon={<Settings className="h-6 w-6 mb-2" />}
            >
              <span className="font-medium">App Manager</span>
              <span className="text-sm opacity-75">Create Connected App</span>
            </Button>

            <Button
              variant="secondary"
              className="p-6 h-auto flex-col"
              onClick={testConnection}
              disabled={isTestingConnection}
              icon={<Database className="h-6 w-6 mb-2" />}
            >
              <span className="font-medium">Test API Access</span>
              <span className="text-sm opacity-75">Verify connection</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};