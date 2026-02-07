# Salesforce Integration for Response-as-a-Service

## Overview

This integration transforms Salesforce CRM data into actionable alerts that trigger automated response kit generation. By monitoring key business metrics in real-time, teams can proactively address customer issues, accelerate deals, and prevent churn.

## Integration Architecture

### Core Components

1. **SalesforceIntegration Service** (`src/services/salesforceIntegration.ts`)
   - Handles authentication via OAuth 2.0
   - Executes SOQL queries for alert detection
   - Maps Salesforce objects to our Alert model
   - Processes webhook notifications for real-time updates

2. **Data Models** (`src/types/salesforce.ts`)
   - Comprehensive type definitions for Salesforce objects
   - Alert rule engine with configurable conditions
   - Webhook payload handling

3. **UI Components** (`src/pages/SalesforceAlerts.tsx`)
   - Dedicated dashboard for Salesforce-generated alerts
   - Real-time sync status monitoring
   - Alert rule management interface

## Alert Types and Salesforce Data Sources

### 1. Deal Stuck Alerts (`deal_stuck`)

**Business Value:** Identify stalled high-value opportunities requiring intervention

**Salesforce Data Sources:**
- `Opportunity.StageName` + `LastModifiedDate`
- `Opportunity.Amount` (threshold-based filtering)
- `Opportunity.IsClosed = false`

**Example SOQL:**
```sql
SELECT Id, Name, Amount, StageName, LastModifiedDate, Account.Name, Account.Id
FROM Opportunity
WHERE Amount > 50000
AND IsClosed = false
AND LastModifiedDate < LAST_N_DAYS:21
```

**Trigger Conditions:**
- Enterprise deals (>$50K) unchanged for 21+ days
- No recent activity on active opportunities
- Key stakeholder meetings missing

### 2. Churn Risk Alerts (`churn_risk`)

**Business Value:** Early warning system for at-risk renewals

**Salesforce Data Sources:**
- `Opportunity.Type = 'Renewal'`
- `Opportunity.Probability < 70%`
- `Contact.IsActive__c = false` (executive sponsor loss)
- `Account.Health_Score__c` (custom field)

**Example SOQL:**
```sql
SELECT Id, Name, Probability, CloseDate, Account.Name, Account.Id
FROM Opportunity
WHERE Type = 'Renewal'
AND Probability < 70
AND CloseDate >= TODAY
AND CloseDate <= NEXT_N_DAYS:90
```

**Trigger Conditions:**
- Renewal probability drops below 70%
- Executive sponsor becomes inactive
- Health score decline >20 points
- Support case volume spike

### 3. Competitive Threat Alerts (`competitor_threat`)

**Business Value:** Rapid response to competitive challenges

**Salesforce Data Sources:**
- `Opportunity.Competitor__c` field population
- `OpportunityCompetitor` junction object
- Lost deal patterns by competitor

**Example SOQL:**
```sql
SELECT Id, Name, Competitor__c, StageName, Account.Name, Account.Id
FROM Opportunity
WHERE Competitor__c != null
AND IsClosed = false
```

**Trigger Conditions:**
- Competitor field populated on active opportunity
- Multiple recent losses to same vendor
- Pricing pressure indicators
- RFP/procurement involvement

### 4. Expansion Opportunity Alerts (`expansion_opportunity`)

**Business Value:** Identify upsell/cross-sell potential

**Salesforce Data Sources:**
- `Account.AnnualRevenue` growth
- Contact role expansion
- Product usage metrics (custom fields)
- Success milestone achievement

## Predefined Alert Rules

The system includes 4 pre-configured rules optimized for common scenarios:

1. **Enterprise Deal Stuck** - High-value stalled opportunities
2. **Renewal Probability Drop** - At-risk renewal identification
3. **Competitive Threat Identified** - Active competitive situations
4. **Executive Sponsor Lost** - Key contact changes

Each rule includes:
- SOQL query for data extraction
- Condition logic for alert scoring
- Severity classification
- Custom description generation

## Real-time Integration Options

### Option 1: Webhook-based (Recommended)

**Setup:**
- Salesforce Flow Builder or Apex Triggers
- HTTP callouts to Response-as-a-Service webhook endpoint
- Real-time processing (<5 seconds)

**Webhook Payload Example:**
```json
{
  "objectType": "Opportunity",
  "objectId": "006XX000004TmiYUAS",
  "changeType": "updated",
  "changedFields": ["StageName", "Probability"],
  "newValues": {"StageName": "Negotiation", "Probability": 65},
  "oldValues": {"StageName": "Proposal", "Probability": 85},
  "timestamp": "2024-01-18T14:30:00.000Z"
}
```

### Option 2: Scheduled Polling

**Setup:**
- Batch processing every 15-30 minutes
- SOQL queries for recent changes
- Higher latency but more reliable

**Query Pattern:**
```sql
SELECT Id, LastModifiedDate, ...
FROM Opportunity
WHERE LastModifiedDate >= YESTERDAY
```

## Configuration and Deployment

### Environment Variables

```env
SALESFORCE_CLIENT_ID=your_connected_app_client_id
SALESFORCE_CLIENT_SECRET=your_connected_app_secret
SALESFORCE_USERNAME=integration@yourcompany.com
SALESFORCE_SECURITY_TOKEN=your_security_token
SALESFORCE_INSTANCE_URL=https://yourinstance.my.salesforce.com
SALESFORCE_API_VERSION=59.0
SALESFORCE_SANDBOX=true
```

### Required Salesforce Setup

1. **Connected App Configuration**
   - OAuth scopes: `api`, `refresh_token`
   - Callback URL for token refresh
   - IP restrictions (production)

2. **Custom Fields** (recommended)
   ```
   Account.Health_Score__c (Number)
   Account.Customer_Success_Manager__c (Text)
   Account.Tier__c (Picklist: Enterprise, Mid-Market, SMB)
   Opportunity.Competitor__c (Picklist)
   Contact.Executive_Sponsor__c (Checkbox)
   Contact.Champion_Status__c (Picklist)
   ```

3. **Permission Sets**
   - Read access to Account, Opportunity, Contact objects
   - Access to custom fields
   - API integration permissions

## Response Kit Generation

When alerts are triggered, the system automatically generates contextual response kits:

### Deal Stuck → Executive Escalation Kit
- C-level outreach email templates
- Competitive battle cards
- Value proposition reinforcement
- Procurement process guides

### Churn Risk → Retention Kit
- Customer success intervention plans
- Executive sponsor relationship mapping
- Retention offer frameworks
- Health score improvement tactics

### Competitive Threat → Competitive Response Kit
- Differentiation talking points
- ROI comparison tools
- Reference customer introductions
- Win-back campaign materials

## Monitoring and Analytics

The integration provides comprehensive visibility:

- **Sync Status Dashboard** - Connection health and last sync time
- **Alert Volume Metrics** - Alerts generated by type and severity
- **Rule Performance** - Hit rates and false positive analysis
- **Response Kit Effectiveness** - Success metrics and engagement tracking

## Next Steps

1. **Phase 1: Basic Integration**
   - Implement core 4 alert rules
   - Webhook endpoint setup
   - Basic UI dashboard

2. **Phase 2: Advanced Features**
   - Custom alert rule builder
   - Machine learning scoring
   - Advanced analytics dashboard

3. **Phase 3: Multi-object Integration**
   - Case/Support ticket analysis
   - Marketing campaign integration
   - Revenue operations workflows

This Salesforce integration transforms reactive customer management into proactive, data-driven response automation.