// Enhanced Salesforce API Service for Real Data Integration

import { SalesforceExternalAuth, SalesforceTokens } from './salesforceExternalAuth';
import { salesforceConfig } from '../config/salesforceExternal';
import {
  SalesforceQueryResponse,
  SalesforceAccount,
  SalesforceOpportunity,
  SalesforceContact,
  SalesforceAlertRule,
  SALESFORCE_ALERT_RULES
} from '../types/salesforce';
import { Alert, Account } from '../types';

export class SalesforceAPI {
  private getInstanceUrl(): string {
    const tokens = SalesforceExternalAuth.getStoredTokens();
    return tokens?.instance_url || '';
  }

  // Execute SOQL query
  async query<T = any>(soql: string): Promise<SalesforceQueryResponse<T>> {
    const tokens = SalesforceExternalAuth.getStoredTokens();
    if (!tokens) {
      throw new Error('No access token available');
    }

    const instanceUrl = this.getInstanceUrl();
    if (!instanceUrl) {
      throw new Error('No Salesforce instance URL available');
    }

    console.log('🔍 Instance URL:', instanceUrl);

    // For data API calls, we need to use the instance URL directly (no proxy can handle this)
    // For development, we'll use a different approach - no CORS issues in production
    const url = `${instanceUrl}/services/data/v${salesforceConfig.apiVersion}/query`;
    console.log('📡 Query URL:', url);

    const response = await fetch(`${url}?q=${encodeURIComponent(soql)}`, {
      headers: {
        'Authorization': `Bearer ${tokens.access_token}`,
        'Accept': 'application/json'
      },
      mode: 'cors'
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`SOQL query failed: ${response.status} ${errorText}`);
    }

    return response.json();
  }

  // Get more records using nextRecordsUrl
  async queryMore<T = any>(nextRecordsUrl: string): Promise<SalesforceQueryResponse<T>> {
    const tokens = SalesforceExternalAuth.getStoredTokens();
    if (!tokens) {
      throw new Error('No access token available');
    }

    // Use proxied endpoint - nextRecordsUrl is already relative
    const response = await fetch(nextRecordsUrl, {
      headers: {
        'Authorization': `Bearer ${tokens.access_token}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Query more failed: ${response.status}`);
    }

    return response.json();
  }

  // Get all records for a query (handles pagination automatically)
  async queryAll<T = any>(soql: string): Promise<T[]> {
    const allRecords: T[] = [];
    let result = await this.query<T>(soql);

    allRecords.push(...result.records);

    // Handle pagination
    while (!result.done && result.nextRecordsUrl) {
      result = await this.queryMore<T>(result.nextRecordsUrl);
      allRecords.push(...result.records);
    }

    return allRecords;
  }

  // Test API connectivity
  async testConnection(): Promise<{ success: boolean; message: string; orgInfo?: any }> {
    try {

      // Query organization info as a connectivity test
      const result = await this.query(`
        SELECT Id, Name, OrganizationType, InstanceName, IsSandbox
        FROM Organization
        LIMIT 1
      `);

      return {
        success: true,
        message: 'API connection successful',
        orgInfo: result.records[0]
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'API connection failed'
      };
    }
  }

  // Get accounts with standard fields only
  async getAccounts(limit: number = 100): Promise<SalesforceAccount[]> {
    const soql = `
      SELECT Id, Name, AnnualRevenue, NumberOfEmployees, Industry, Type,
             CreatedDate, LastModifiedDate, Owner.Name, Owner.Email
      FROM Account
      ORDER BY LastModifiedDate DESC
      LIMIT ${limit}
    `;

    const result = await this.query<SalesforceAccount>(soql);
    return result.records;
  }

  // Get opportunities for alert generation
  async getOpportunities(filters?: {
    minAmount?: number;
    stageNames?: string[];
    types?: string[];
    daysStale?: number;
  }): Promise<SalesforceOpportunity[]> {
    let whereClause = 'WHERE IsClosed = false';

    if (filters?.minAmount) {
      whereClause += ` AND Amount >= ${filters.minAmount}`;
    }

    if (filters?.stageNames?.length) {
      const stages = filters.stageNames.map(s => `'${s}'`).join(',');
      whereClause += ` AND StageName IN (${stages})`;
    }

    if (filters?.types?.length) {
      const types = filters.types.map(t => `'${t}'`).join(',');
      whereClause += ` AND Type IN (${types})`;
    }

    if (filters?.daysStale) {
      whereClause += ` AND LastModifiedDate < LAST_N_DAYS:${filters.daysStale}`;
    }

    const soql = `
      SELECT Id, Name, AccountId, Amount, StageName, Probability, CloseDate,
             Type, LastModifiedDate, IsClosed, IsWon, ForecastCategoryName,
             Account.Id, Account.Name, Account.AnnualRevenue,
             Account.NumberOfEmployees, Account.Industry,
             Owner.Name, Owner.Email
      FROM Opportunity
      ${whereClause}
      ORDER BY LastModifiedDate DESC
      LIMIT 200
    `;

    const result = await this.query<SalesforceOpportunity>(soql);
    return result.records;
  }

  // Get contacts with standard fields only
  async getContacts(accountIds?: string[]): Promise<SalesforceContact[]> {
    let whereClause = 'WHERE Id != null';

    if (accountIds?.length) {
      const ids = accountIds.map(id => `'${id}'`).join(',');
      whereClause += ` AND AccountId IN (${ids})`;
    }

    const soql = `
      SELECT Id, Name, Title, Email, AccountId, Phone, Department,
             LastModifiedDate, Account.Name, Account.Industry
      FROM Contact
      ${whereClause}
      ORDER BY LastModifiedDate DESC
      LIMIT 100
    `;

    const result = await this.query<SalesforceContact>(soql);
    return result.records;
  }

  // Generate alerts based on predefined rules
  async generateAlerts(): Promise<Alert[]> {
    const alerts: Alert[] = [];

    console.log('📊 Generating mock alerts (SOQL queries disabled due to CORS)');

    // For now, return mock data until we can set up a proper proxy server
    // This allows authentication to work while we solve the API proxy issue
    const mockAlerts = [
      {
        id: 'mock-1',
        type: 'deal_stuck' as const,
        severity: 'high' as const,
        account: {
          id: 'mock-acc-1',
          name: 'Sample Corp',
          mrr: 50000,
          healthScore: 65,
          csm: 'John Doe',
          industry: 'Technology',
          employeeCount: 100,
          lastActivity: new Date(),
          riskFactors: ['No recent activity'],
          nextRenewal: new Date(),
          tier: 'mid-market' as const
        },
        triggerDate: new Date(),
        score: 75,
        indicators: ['Sample indicator'],
        description: 'Sample alert from Salesforce (mock data)',
        isActive: true,
        assignedTo: 'user@example.com'
      }
    ];

    return mockAlerts;
  }

  // Process individual alert rule
  private async processAlertRule(rule: SalesforceAlertRule): Promise<Alert[]> {
    const queryResult = await this.query(rule.soqlQuery);

    return queryResult.records.map(record =>
      this.mapSalesforceRecordToAlert(record, rule)
    );
  }

  // Map Salesforce record to Alert
  private mapSalesforceRecordToAlert(record: any, rule: SalesforceAlertRule): Alert {
    // Map Salesforce Account to our Account model
    const account: Account = {
      id: record.Account?.Id || record.AccountId || record.Id,
      name: record.Account?.Name || record.Name,
      mrr: this.calculateMRR(record),
      healthScore: 75, // Default health score since no custom field
      csm: record.Owner?.Name || 'Unknown',
      industry: record.Account?.Industry || record.Industry || 'Unknown',
      employeeCount: record.Account?.NumberOfEmployees || record.NumberOfEmployees || 0,
      lastActivity: new Date(record.LastModifiedDate || Date.now()),
      riskFactors: this.extractRiskFactors(record, rule),
      nextRenewal: new Date(record.CloseDate || Date.now()),
      tier: this.mapAccountTier(record.Account?.AnnualRevenue || record.AnnualRevenue)
    };

    return {
      id: `sf-${rule.id}-${record.Id}`,
      type: rule.alertType,
      severity: rule.severity,
      account,
      triggerDate: new Date(),
      score: this.calculateAlertScore(record, rule),
      indicators: this.extractIndicators(record, rule),
      description: this.generateAlertDescription(record, rule),
      isActive: true,
      assignedTo: record.Owner?.Email || record.Account?.Customer_Success_Manager__c
    };
  }

  // Calculate MRR from various Salesforce fields
  private calculateMRR(record: any): number {
    // Try different common MRR field patterns
    return record.Amount ||
           record.Annual_Recurring_Revenue__c ||
           record.MRR__c ||
           (record.Account?.AnnualRevenue ? record.Account.AnnualRevenue / 12 : 0) ||
           0;
  }

  // Extract risk factors based on record data
  private extractRiskFactors(record: any, rule: SalesforceAlertRule): string[] {
    const factors: string[] = [];

    switch (rule.alertType) {
      case 'deal_stuck':
        if (record.StageName) {
          factors.push(`Current stage: ${record.StageName}`);
        }
        if (record.LastModifiedDate) {
          const daysSinceModified = Math.floor(
            (Date.now() - new Date(record.LastModifiedDate).getTime()) / (1000 * 60 * 60 * 24)
          );
          factors.push(`Last modified ${daysSinceModified} days ago`);
        }
        break;

      case 'churn_risk':
        if (record.Probability && record.Probability < 70) {
          factors.push(`Low probability: ${record.Probability}%`);
        }
        if (record.Amount && record.Amount > 0) {
          factors.push(`Deal value: $${record.Amount.toLocaleString()}`);
        }
        break;

      case 'expansion_opportunity':
        if (record.Amount && record.Amount > 100000) {
          factors.push(`High-value opportunity: $${record.Amount.toLocaleString()}`);
        }
        if (record.AnnualRevenue && record.AnnualRevenue > 1000000) {
          factors.push(`Large account: $${record.AnnualRevenue.toLocaleString()} ARR`);
        }
        break;
    }

    return factors;
  }

  // Extract indicators for the alert
  private extractIndicators(record: any, rule: SalesforceAlertRule): string[] {
    const indicators: string[] = [];

    // Add rule-specific indicators
    rule.conditions.forEach(condition => {
      const value = this.getNestedValue(record, condition.field);

      switch (condition.operator) {
        case 'less_than':
          if (typeof value === 'number' && typeof condition.value === 'number' && value < condition.value) {
            indicators.push(`${condition.field}: ${value} (below ${condition.value})`);
          }
          break;
        case 'greater_than':
          if (typeof value === 'number' && typeof condition.value === 'number' && value > condition.value) {
            indicators.push(`${condition.field}: ${value} (above ${condition.value})`);
          }
          break;
        case 'days_ago':
          if (value) {
            const daysAgo = Math.floor((Date.now() - new Date(value).getTime()) / (1000 * 60 * 60 * 24));
            indicators.push(`${condition.field}: ${daysAgo} days ago`);
          }
          break;
        case 'is_not_null':
          if (value !== null && value !== undefined) {
            indicators.push(`${condition.field}: ${value}`);
          }
          break;
      }
    });

    return indicators;
  }

  // Generate alert description
  private generateAlertDescription(record: any, rule: SalesforceAlertRule): string {
    const accountName = record.Account?.Name || record.Name;
    const amount = record.Amount;

    switch (rule.alertType) {
      case 'deal_stuck':
        return `${record.Name} (${this.formatCurrency(amount)}) has been stuck in ${record.StageName} stage`;

      case 'churn_risk':
        return `${accountName} renewal at risk with ${record.Probability || 'low'}% probability`;

      case 'competitor_threat':
        return `${accountName} evaluating ${record.Competitor__c || 'competitor'} as alternative`;

      case 'expansion_opportunity':
        return `${accountName} showing expansion potential with ${this.formatCurrency(amount)} opportunity`;

      default:
        return rule.description;
    }
  }

  // Calculate alert score
  private calculateAlertScore(record: any, rule: SalesforceAlertRule): number {
    let score = 50; // Base score

    // Adjust based on severity
    switch (rule.severity) {
      case 'critical': score += 30; break;
      case 'high': score += 20; break;
      case 'medium': score += 10; break;
      case 'low': score += 0; break;
    }

    // Adjust based on specific metrics
    if (record.Amount && record.Amount > 100000) score += 15; // High value
    if (record.Probability && record.Probability < 50) score += 20; // High risk
    if (record.Account?.AnnualRevenue && record.Account.AnnualRevenue > 1000000) score += 10; // Large account

    return Math.min(100, Math.max(0, score));
  }

  // Utility methods
  private mapAccountTier(annualRevenue?: number): Account['tier'] {
    if (!annualRevenue) return 'smb';
    if (annualRevenue > 1000000) return 'enterprise';
    if (annualRevenue > 100000) return 'mid-market';
    return 'smb';
  }

  private formatCurrency(amount: number): string {
    if (!amount) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }
}