# Salesforce Integration Setup Guide

## Overview

This guide walks you through connecting your Response-as-a-Service platform to real Salesforce data. The integration uses OAuth 2.0 for secure authentication and provides real-time alert generation from your CRM data.

## Prerequisites

- Admin access to your Salesforce org
- Response-as-a-Service application running locally or deployed
- Basic understanding of Salesforce Connected Apps

## Step 1: Create a Connected App in Salesforce

### 1.1 Navigate to App Manager
1. Log into your Salesforce org
2. Go to **Setup** → **Apps** → **App Manager**
3. Click **New Connected App**

### 1.2 Basic Information
Fill out the basic information:
- **Connected App Name**: `Response as a Service Integration`
- **API Name**: `Response_as_a_Service_Integration`
- **Contact Email**: Your email address
- **Description**: `Integration for automated response kit generation`

### 1.3 API (Enable OAuth Settings)
Enable OAuth settings with these configurations:

**✅ Enable OAuth Settings**: Checked

**Callback URL**:
```
http://localhost:3000/auth/salesforce/callback
```
> For production, replace `localhost:3000` with your actual domain

**Selected OAuth Scopes**:
- Access and manage your data (api)
- Perform requests on your behalf at any time (refresh_token)
- Access the identity URL service (web)

**Additional Settings**:
- ✅ **Require Secret for Web Server Flow**: Checked
- ✅ **Require Secret for Refresh Token Flow**: Checked
- ❌ **Enable Client Credentials Flow**: Unchecked

### 1.4 Save and Note Credentials
1. Click **Save**
2. Wait 2-10 minutes for the Connected App to propagate
3. Copy the **Consumer Key** and **Consumer Secret**

## Step 2: Configure OAuth Policies

### 2.1 Manage Connected App
1. Go back to **App Manager**
2. Find your Connected App and click **▼** → **Manage**

### 2.2 OAuth Policies
Configure these settings:

**Permitted Users**:
- For Development: `All users may self-authorize`
- For Production: `Admin approved users are pre-authorized`

**IP Relaxation**:
- For Development: `Relax IP restrictions`
- For Production: `Enforce IP restrictions`

**Refresh Token Policy**:
- `Refresh token is valid until revoked`

**Session Timeout**:
- Set according to your security requirements (e.g., 12 hours)

### 2.3 Save Configuration
Click **Save** to apply the changes.

## Step 3: Environment Configuration

### 3.1 Copy Environment Template
```bash
cp .env.example .env.local
```

### 3.2 Configure Variables
Edit `.env.local` with your Salesforce credentials:

```env
# Salesforce Connected App Credentials
REACT_APP_SALESFORCE_CLIENT_ID=3MVG9...your_consumer_key_here
REACT_APP_SALESFORCE_CLIENT_SECRET=123456...your_consumer_secret_here
REACT_APP_SALESFORCE_REDIRECT_URI=http://localhost:3000/auth/salesforce/callback

# Environment Settings (for development)
REACT_APP_SALESFORCE_SANDBOX=true
REACT_APP_SALESFORCE_DEBUG=true

# Optional: Username/Password Flow (not recommended)
# REACT_APP_SALESFORCE_USERNAME=integration@yourcompany.com.sandbox
# REACT_APP_SALESFORCE_SECURITY_TOKEN=abc123def456
```

### 3.3 Restart Application
```bash
npm start
```

## Step 4: Test the Connection

### 4.1 Navigate to Setup Page
1. Open your application
2. Go to **Salesforce Setup** in the sidebar
3. Click **Connect to Salesforce**

### 4.2 OAuth Flow
1. You'll be redirected to Salesforce login
2. Enter your Salesforce credentials
3. Authorize the application
4. You'll be redirected back with a success message

### 4.3 Verify Connection
1. Check the connection status shows "Connected"
2. Verify your user and org information is displayed
3. Test the API connection

## Step 5: Configure Custom Fields (Optional)

For enhanced alert generation, add these custom fields to your Salesforce org:

### Account Object
```
Health_Score__c (Number, 0-100)
Customer_Success_Manager__c (Text, 255)
Tier__c (Picklist: Enterprise, Mid-Market, SMB)
Renewal_Date__c (Date)
```

### Opportunity Object
```
Competitor__c (Picklist: Add your main competitors)
```

### Contact Object
```
Executive_Sponsor__c (Checkbox)
Champion_Status__c (Picklist: Champion, Supporter, Neutral, Blocker)
Decision_Maker__c (Checkbox)
IsActive__c (Checkbox, Default: True)
```

## Step 6: Production Configuration

### 6.1 Security Settings
For production deployment:

1. **Update Callback URL**:
   ```
   https://yourdomain.com/auth/salesforce/callback
   ```

2. **Restrict IP Addresses**:
   - Go to Connected App → Manage
   - Set IP ranges for your application servers

3. **Create Integration User**:
   - Create a dedicated user for the integration
   - Assign minimal required permissions
   - Use this user for the Connected App

### 6.2 Permission Set
Create a permission set with these minimum permissions:

**Object Permissions**:
- Account: Read
- Opportunity: Read
- Contact: Read
- Organization: Read (for connection testing)

**System Permissions**:
- API Enabled
- View Setup and Configuration

### 6.3 Environment Variables
Update production environment:

```env
REACT_APP_SALESFORCE_SANDBOX=false
REACT_APP_SALESFORCE_DEBUG=false
REACT_APP_SALESFORCE_LOGIN_URL=https://login.salesforce.com
```

## Troubleshooting

### Common Issues

**❌ "Invalid client_id" Error**
- Verify the Consumer Key is correct
- Wait 2-10 minutes after creating the Connected App
- Check for extra spaces in the key

**❌ "Redirect URI Mismatch"**
- Ensure the callback URL matches exactly
- Check for trailing slashes
- Verify the protocol (http vs https)

**❌ "Insufficient Privileges"**
- Check user permissions
- Verify the user can access API
- Ensure the Connected App is approved

**❌ "INVALID_GRANT" Error**
- Token has expired or been revoked
- Clear browser storage and re-authenticate
- Check if the user's password was changed

### Debug Mode
Enable debug mode in `.env.local`:
```env
REACT_APP_SALESFORCE_DEBUG=true
```

This will log additional information to the browser console.

### API Rate Limits
Salesforce has API rate limits:
- **Production**: 15,000 calls per 24 hours (default)
- **Sandbox**: 5,000 calls per 24 hours (default)

Monitor usage in **Setup** → **System Overview** → **API Usage**.

## Security Best Practices

1. **Use Dedicated Integration User**
   - Create a specific user for the integration
   - Assign minimal required permissions
   - Use a strong password and enable MFA

2. **Regular Security Reviews**
   - Monitor Connected App usage
   - Review and rotate secrets regularly
   - Audit user access and permissions

3. **Network Security**
   - Restrict IP addresses in production
   - Use HTTPS for all communications
   - Implement proper firewall rules

4. **Data Protection**
   - Never commit secrets to version control
   - Use environment variables for all credentials
   - Implement proper access controls

## Support

If you encounter issues:

1. Check the Salesforce Setup page in the application
2. Review browser developer console for errors
3. Verify all configuration steps were completed
4. Check Salesforce login history for authentication attempts

For Salesforce-specific issues, consult the [Salesforce Developer Documentation](https://developer.salesforce.com/docs/).