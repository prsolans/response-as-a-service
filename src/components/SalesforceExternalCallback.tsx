// OAuth callback handler for Salesforce External Client Apps

import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SalesforceExternalAuth } from '../services/salesforceExternalAuth';

export const SalesforceExternalCallback: React.FC = () => {
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [error, setError] = useState<string>('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get('code');
        const error = searchParams.get('error');
        const errorDescription = searchParams.get('error_description');
        const state = searchParams.get('state');

        if (error) {
          throw new Error(`OAuth Error: ${error} - ${errorDescription}`);
        }

        if (!code) {
          throw new Error('No authorization code received');
        }

        console.log('🔄 Processing OAuth callback for External Client App...');
        console.log('📥 Authorization code received');

        // Exchange code for tokens
        const tokens = await SalesforceExternalAuth.handleOAuthCallback(code, state || undefined);

        console.log('✅ OAuth flow completed successfully');
        console.log('🏢 Connected to:', tokens.instance_url);

        setStatus('success');

        // Redirect to setup page after short delay
        setTimeout(() => {
          navigate('/salesforce-setup');
        }, 2000);

      } catch (error) {
        console.error('❌ OAuth callback failed:', error);
        setError(error instanceof Error ? error.message : 'Unknown error occurred');
        setStatus('error');

        // Redirect to setup page after delay
        setTimeout(() => {
          navigate('/salesforce-setup');
        }, 5000);
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  if (status === 'processing') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Connecting to Salesforce
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Processing External Client App authentication...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <div className="text-center">
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Connection Successful!
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Successfully connected to your Salesforce org via External Client App.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Redirecting to setup page...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="text-center">
          <div className="w-8 h-8 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Connection Failed
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Failed to connect to Salesforce External Client App.
          </p>
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3 mb-4">
            <p className="text-sm text-red-600 dark:text-red-400 font-mono">
              {error}
            </p>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Redirecting to setup page...
          </p>
        </div>
      </div>
    </div>
  );
};