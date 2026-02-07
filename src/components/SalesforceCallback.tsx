import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SalesforceAuthService } from '../services/salesforceAuth';
import { Card, CardContent } from './ui/Card';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';

export const SalesforceCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [message, setMessage] = useState('Processing authentication...');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get('code');
        const error = searchParams.get('error');
        const state = searchParams.get('state');

        if (error) {
          setStatus('error');
          setMessage(`Authentication error: ${error}`);
          return;
        }

        if (!code) {
          setStatus('error');
          setMessage('No authorization code received');
          return;
        }

        // Exchange code for tokens
        await SalesforceAuthService.handleOAuthCallback(code, state || undefined);

        // Test the connection
        const connectionTest = await SalesforceAuthService.testConnection();

        if (connectionTest.success) {
          setStatus('success');
          setMessage(`Successfully connected to Salesforce as ${connectionTest.userInfo?.display_name || 'user'}`);

          // Redirect after successful authentication
          setTimeout(() => {
            navigate('/salesforce-alerts');
          }, 2000);
        } else {
          setStatus('error');
          setMessage(`Connection test failed: ${connectionTest.message}`);
        }

      } catch (error) {
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Authentication failed');
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <Card className="max-w-md w-full mx-4">
        <CardContent className="p-8 text-center">
          <div className="mb-6">
            {status === 'processing' && (
              <Loader className="h-12 w-12 animate-spin text-primary-600 mx-auto" />
            )}
            {status === 'success' && (
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
            )}
            {status === 'error' && (
              <AlertCircle className="h-12 w-12 text-red-600 mx-auto" />
            )}
          </div>

          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            {status === 'processing' && 'Connecting to Salesforce'}
            {status === 'success' && 'Connection Successful!'}
            {status === 'error' && 'Connection Failed'}
          </h2>

          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {message}
          </p>

          {status === 'success' && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Redirecting to Salesforce Alerts...
            </p>
          )}

          {status === 'error' && (
            <button
              onClick={() => navigate('/salesforce-alerts')}
              className="btn-primary"
            >
              Go to Salesforce Alerts
            </button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};