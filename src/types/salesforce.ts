// Salesforce-specific data models and integration types

import { Alert, Account } from './index';

// Salesforce Object Mappings
export interface SalesforceAccount {
  Id: string;
  Name: string;
  AnnualRevenue: number;
  NumberOfEmployees: number;
  Industry: string;
  Type: string;
  LastActivityDate: string;
  Health_Score__c?: number;
  Renewal_Date__c?: string;
  Customer_Success_Manager__c?: string;
  Tier__c?: 'Enterprise' | 'Mid-Market' | 'SMB';
}

export interface SalesforceOpportunity {
  Id: string;
  Name: string;
  AccountId: string;
  Amount: number;
  StageName: string;
  Probability: number;
  CloseDate: string;
  Type: 'New Business' | 'Renewal' | 'Upsell' | 'Cross-sell';
  LastModifiedDate: string;
  LastActivityDate: string;
  Competitor__c?: string;
  IsClosed: boolean;
  IsWon: boolean;
  ForecastCategoryName: string;
  Account: SalesforceAccount;
}

export interface SalesforceContact {
  Id: string;
  Name: string;
  Title: string;
  Email: string;
  AccountId: string;
  IsActive__c: boolean;
  LastActivityDate: string;
  Decision_Maker__c?: boolean;
  Executive_Sponsor__c?: boolean;
  Champion_Status__c?: 'Champion' | 'Supporter' | 'Neutral' | 'Blocker';
}

export interface SalesforceTask {
  Id: string;
  Subject: string;
  Description: string;
  WhoId: string; // Contact Id
  WhatId: string; // Opportunity/Account Id
  ActivityDate: string;
  Status: 'Completed' | 'In Progress' | 'Waiting on someone else' | 'Deferred';
  Type: string;
  CreatedDate: string;
}

export interface SalesforceCase {
  Id: string;
  Subject: string;
  AccountId: string;
  ContactId: string;
  Status: string;
  Priority: 'High' | 'Medium' | 'Low';
  Type: string;
  CreatedDate: string;
  ClosedDate?: string;
  Escalated: boolean;
}

// Alert Generation Rules from Salesforce Data
export interface SalesforceAlertRule {
  id: string;
  name: string;
  alertType: Alert['type'];
  severity: Alert['severity'];
  conditions: SalesforceCondition[];
  soqlQuery: string;
  enabled: boolean;
  lastRunDate?: string;
  description: string;
}

export interface SalesforceCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'changed' | 'days_ago' | 'is_not_null';
  value: string | number | boolean | null;
  timeframe?: number; // For time-based conditions
}

// Integration Configuration
export interface SalesforceConfig {
  instanceUrl: string;
  clientId: string;
  clientSecret: string;
  username: string;
  securityToken: string;
  apiVersion: string;
  sandbox: boolean;
}

// Webhook Payload from Salesforce
export interface SalesforceWebhookPayload {
  objectType: 'Opportunity' | 'Account' | 'Contact' | 'Task' | 'Case';
  objectId: string;
  changeType: 'created' | 'updated' | 'deleted';
  changedFields?: string[];
  newValues?: Record<string, any>;
  oldValues?: Record<string, any>;
  timestamp: string;
}

// Data Transformation
export interface SalesforceDataMapper {
  mapAccount(sfAccount: SalesforceAccount): Account;
  mapOpportunityToAlert(opportunity: SalesforceOpportunity, rule: SalesforceAlertRule): Alert;
  mapContactChangeToAlert(contact: SalesforceContact, changeType: string): Alert;
}

// API Response Types
export interface SalesforceQueryResponse<T> {
  totalSize: number;
  done: boolean;
  nextRecordsUrl?: string;
  records: T[];
}

export interface SalesforceLoginResponse {
  access_token: string;
  instance_url: string;
  id: string;
  token_type: string;
  issued_at: string;
  signature: string;
}

// Predefined Alert Rules for Common Scenarios - Using only standard Salesforce fields
export const SALESFORCE_ALERT_RULES: SalesforceAlertRule[] = [
  {
    id: 'recent_opportunities',
    name: 'Recent Opportunities',
    alertType: 'deal_stuck',
    severity: 'medium',
    conditions: [
      { field: 'IsClosed', operator: 'equals', value: false }
    ],
    soqlQuery: `SELECT Id, Name, Amount, StageName, Probability, CloseDate,
                       LastModifiedDate, Account.Name, Account.Id,
                       Owner.Name, Owner.Email
                FROM Opportunity
                WHERE IsClosed = false
                ORDER BY LastModifiedDate DESC
                LIMIT 10`,
    enabled: true,
    description: 'Recent open opportunities for monitoring'
  },
  {
    id: 'low_probability_deals',
    name: 'Low Probability Deals',
    alertType: 'churn_risk',
    severity: 'high',
    conditions: [
      { field: 'Probability', operator: 'less_than', value: 50 },
      { field: 'IsClosed', operator: 'equals', value: false }
    ],
    soqlQuery: `SELECT Id, Name, Amount, StageName, Probability, CloseDate,
                       Account.Name, Account.Id, Owner.Name, Owner.Email
                FROM Opportunity
                WHERE IsClosed = false
                AND Probability < 50
                AND Amount > 0
                ORDER BY Probability ASC
                LIMIT 10`,
    enabled: true,
    description: 'Open opportunities with low probability of closure'
  },
  {
    id: 'high_value_opportunities',
    name: 'High Value Opportunities',
    alertType: 'expansion_opportunity',
    severity: 'high',
    conditions: [
      { field: 'Amount', operator: 'greater_than', value: 100000 },
      { field: 'IsClosed', operator: 'equals', value: false }
    ],
    soqlQuery: `SELECT Id, Name, Amount, StageName, Probability, CloseDate,
                       Account.Name, Account.Id, Owner.Name, Owner.Email
                FROM Opportunity
                WHERE IsClosed = false
                AND Amount > 100000
                ORDER BY Amount DESC
                LIMIT 10`,
    enabled: true,
    description: 'High-value opportunities requiring attention'
  },
  {
    id: 'recent_accounts',
    name: 'Recently Modified Accounts',
    alertType: 'expansion_opportunity',
    severity: 'medium',
    conditions: [
      { field: 'LastModifiedDate', operator: 'days_ago', value: 7 }
    ],
    soqlQuery: `SELECT Id, Name, Type, Industry, AnnualRevenue,
                       NumberOfEmployees, LastModifiedDate,
                       Owner.Name, Owner.Email
                FROM Account
                WHERE LastModifiedDate >= LAST_N_DAYS:7
                ORDER BY LastModifiedDate DESC
                LIMIT 10`,
    enabled: true,
    description: 'Accounts with recent activity requiring follow-up'
  }
];