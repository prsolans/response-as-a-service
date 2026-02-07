// Salesforce Integration Service for Alert Generation

import {
  SalesforceConfig,
  SalesforceQueryResponse,
  SalesforceLoginResponse,
  SalesforceOpportunity,
  SalesforceContact,
  SalesforceAlertRule,
  SalesforceWebhookPayload,
  SALESFORCE_ALERT_RULES
} from '../types/salesforce';
import { Alert, Account } from '../types';

export class SalesforceIntegration {
  private config: SalesforceConfig;
  private accessToken: string | null = null;
  private instanceUrl: string | null = null;

  constructor(config: SalesforceConfig) {
    this.config = config;
  }

  // Authentication
  async authenticate(): Promise<void> {
    const loginUrl = this.config.sandbox
      ? 'https://test.salesforce.com/services/oauth2/token'
      : 'https://login.salesforce.com/services/oauth2/token';

    const body = new URLSearchParams({
      grant_type: 'password',
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      username: this.config.username,
      password: this.config.username + this.config.securityToken
    });

    const response = await fetch(loginUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });

    if (!response.ok) {
      throw new Error(`Salesforce authentication failed: ${response.statusText}`);
    }

    const data: SalesforceLoginResponse = await response.json();
    this.accessToken = data.access_token;
    this.instanceUrl = data.instance_url;
  }

  // Generic SOQL Query
  async query<T>(soql: string): Promise<SalesforceQueryResponse<T>> {
    if (!this.accessToken) {
      await this.authenticate();
    }

    const url = `${this.instanceUrl}/services/data/v${this.config.apiVersion}/query`;
    const response = await fetch(`${url}?q=${encodeURIComponent(soql)}`, {
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Salesforce query failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Alert Generation Methods
  async generateAlertsFromRules(): Promise<Alert[]> {
    const alerts: Alert[] = [];

    for (const rule of SALESFORCE_ALERT_RULES.filter(r => r.enabled)) {
      try {
        const ruleAlerts = await this.processAlertRule(rule);
        alerts.push(...ruleAlerts);
      } catch (error) {
        console.error(`Failed to process rule ${rule.name}:`, error);
      }
    }

    return alerts;
  }

  private async processAlertRule(rule: SalesforceAlertRule): Promise<Alert[]> {
    const queryResult = await this.query(rule.soqlQuery);

    return queryResult.records.map(record => {
      return this.mapSalesforceRecordToAlert(record, rule);
    });
  }

  private mapSalesforceRecordToAlert(record: any, rule: SalesforceAlertRule): Alert {
    // Map Salesforce Account to our Account model
    const account: Account = {
      id: record.Account?.Id || record.AccountId,
      name: record.Account?.Name || record.Name,
      mrr: record.Amount || 0,
      healthScore: record.Account?.Health_Score__c || 50,
      csm: record.Account?.Customer_Success_Manager__c || 'Unknown',
      industry: record.Account?.Industry || 'Unknown',
      employeeCount: record.Account?.NumberOfEmployees || 0,
      lastActivity: new Date(record.LastActivityDate || Date.now()),
      riskFactors: this.extractRiskFactors(record, rule),
      nextRenewal: new Date(record.CloseDate || Date.now()),
      tier: this.mapAccountTier(record.Account?.AnnualRevenue)
    };

    return {
      id: `sf-${record.Id}`,
      type: rule.alertType,
      severity: rule.severity,
      account,
      triggerDate: new Date(),
      score: this.calculateAlertScore(record, rule),
      indicators: this.extractIndicators(record, rule),
      description: this.generateAlertDescription(record, rule),
      isActive: true,
      assignedTo: record.OwnerId || record.Account?.Customer_Success_Manager__c
    };
  }

  private extractRiskFactors(record: any, rule: SalesforceAlertRule): string[] {
    const factors: string[] = [];

    switch (rule.alertType) {
      case 'deal_stuck':
        factors.push(`Stuck in ${record.StageName} stage`);
        if (record.LastActivityDate) {
          const daysSinceActivity = Math.floor(
            (Date.now() - new Date(record.LastActivityDate).getTime()) / (1000 * 60 * 60 * 24)
          );
          factors.push(`No activity for ${daysSinceActivity} days`);
        }
        break;

      case 'churn_risk':
        if (record.Probability < 70) {
          factors.push(`Low renewal probability: ${record.Probability}%`);
        }
        break;

      case 'competitor_threat':
        if (record.Competitor__c) {
          factors.push(`Competing against ${record.Competitor__c}`);
        }
        break;
    }

    return factors;
  }

  private extractIndicators(record: any, rule: SalesforceAlertRule): string[] {
    const indicators: string[] = [];

    // Common indicators based on rule conditions
    rule.conditions.forEach(condition => {
      const value = this.getNestedValue(record, condition.field);

      switch (condition.operator) {
        case 'less_than':
          if (typeof value === 'number' && typeof condition.value === 'number' && condition.value !== null && value < condition.value) {
            indicators.push(`${condition.field}: ${value} (below threshold)`);
          }
          break;
        case 'greater_than':
          if (typeof value === 'number' && typeof condition.value === 'number' && condition.value !== null && value > condition.value) {
            indicators.push(`${condition.field}: ${value} (above threshold)`);
          }
          break;
        case 'days_ago':
          if (value) {
            const daysAgo = Math.floor((Date.now() - new Date(value).getTime()) / (1000 * 60 * 60 * 24));
            indicators.push(`${condition.field}: ${daysAgo} days ago`);
          }
          break;
      }
    });

    return indicators;
  }

  private generateAlertDescription(record: any, rule: SalesforceAlertRule): string {
    switch (rule.alertType) {
      case 'deal_stuck':
        return `${record.Name} (${this.formatCurrency(record.Amount)}) has been stuck in ${record.StageName} stage`;

      case 'churn_risk':
        return `${record.Account?.Name || record.Name} renewal at risk with ${record.Probability}% probability`;

      case 'competitor_threat':
        return `${record.Account?.Name || record.Name} evaluating ${record.Competitor__c} as alternative`;

      case 'expansion_opportunity':
        return `${record.Account?.Name || record.Name} showing expansion potential`;

      default:
        return rule.description;
    }
  }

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

    return Math.min(100, Math.max(0, score));
  }

  // Webhook Handler for Real-time Updates
  async handleWebhook(payload: SalesforceWebhookPayload): Promise<Alert[]> {
    const alerts: Alert[] = [];

    // Find applicable rules for this object type and change
    const applicableRules = SALESFORCE_ALERT_RULES.filter(rule => {
      return rule.enabled && this.isRuleApplicable(rule, payload);
    });

    for (const rule of applicableRules) {
      try {
        // Query the specific record that changed
        const recordQuery = this.buildRecordQuery(rule, payload.objectId);
        const result = await this.query(recordQuery);

        if (result.records.length > 0) {
          const alert = this.mapSalesforceRecordToAlert(result.records[0], rule);
          alerts.push(alert);
        }
      } catch (error) {
        console.error(`Failed to process webhook for rule ${rule.name}:`, error);
      }
    }

    return alerts;
  }

  // Utility Methods
  private mapAccountTier(annualRevenue?: number): Account['tier'] {
    if (!annualRevenue) return 'smb';
    if (annualRevenue > 1000000) return 'enterprise';
    if (annualRevenue > 100000) return 'mid-market';
    return 'smb';
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private isRuleApplicable(rule: SalesforceAlertRule, payload: SalesforceWebhookPayload): boolean {
    // Check if the changed fields match rule conditions
    if (!payload.changedFields) return true;

    return rule.conditions.some(condition =>
      payload.changedFields!.includes(condition.field)
    );
  }

  private buildRecordQuery(rule: SalesforceAlertRule, recordId: string): string {
    // Extract SELECT and FROM parts from the rule's SOQL
    const soqlParts = rule.soqlQuery.match(/SELECT\s+(.*?)\s+FROM\s+(\w+)/i);
    if (!soqlParts) {
      throw new Error(`Invalid SOQL in rule: ${rule.name}`);
    }

    const [, selectClause, fromClause] = soqlParts;
    return `SELECT ${selectClause} FROM ${fromClause} WHERE Id = '${recordId}'`;
  }
}

// Configuration factory
export const createSalesforceIntegration = (config: SalesforceConfig): SalesforceIntegration => {
  return new SalesforceIntegration(config);
};

// Default configuration for development
export const defaultSalesforceConfig: Partial<SalesforceConfig> = {
  apiVersion: '59.0',
  sandbox: true,
  instanceUrl: 'https://your-instance.my.salesforce.com'
};