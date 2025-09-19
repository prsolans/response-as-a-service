// Core data models for Response-as-a-Service platform

export type AlertType = 'churn_risk' | 'deal_stuck' | 'competitor_threat' | 'expansion_opportunity';
export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low';
export type KitStatus = 'generating' | 'draft' | 'deployed' | 'scheduled' | 'archived';

export interface Account {
  id: string;
  name: string;
  mrr: number;
  healthScore: number;
  csm: string;
  industry: string;
  employeeCount: number;
  lastActivity: Date;
  riskFactors: string[];
  nextRenewal: Date;
  tier: 'enterprise' | 'mid-market' | 'smb';
}

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  account: Account;
  triggerDate: Date;
  score: number;
  indicators: string[];
  description: string;
  isActive: boolean;
  assignedTo?: string;
}

export interface Email {
  id: string;
  subject: string;
  previewText: string;
  htmlContent: string;
  recipient: 'customer' | 'internal' | 'partner';
  template: string;
  variables: Record<string, any>;
  estimatedReadTime: number;
}

export interface Presentation {
  id: string;
  title: string;
  slides: PresentationSlide[];
  template: string;
  estimatedDuration: number;
}

export interface PresentationSlide {
  id: string;
  title: string;
  content: string;
  slideType: 'title' | 'content' | 'comparison' | 'chart' | 'conclusion';
  notes?: string;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  discountPercentage?: number;
  discountAmount?: number;
  validUntil: Date;
  terms: string[];
  approvalRequired: boolean;
  approvedBy?: string;
  offerType: 'discount' | 'extension' | 'upgrade' | 'add-on';
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  dueDate: Date;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed';
  estimatedHours: number;
}

export interface BattleCard {
  id: string;
  competitor: string;
  strengths: string[];
  weaknesses: string[];
  keyDifferentiators: string[];
  pricingComparison: string;
  winningTactics: string[];
}

export interface Document {
  id: string;
  title: string;
  type: 'brief' | 'proposal' | 'analysis' | 'summary';
  content: string;
  sections: DocumentSection[];
  wordCount: number;
  estimatedReadTime: number;
}

export interface DocumentSection {
  id: string;
  title: string;
  content: string;
  order: number;
}

export interface ResponseKit {
  id: string;
  alert: Alert;
  status: KitStatus;
  components: {
    emails: Email[];
    presentation?: Presentation;
    offers: Offer[];
    tasks: Task[];
    battleCards: BattleCard[];
    brief: Document;
  };
  generatedAt: Date;
  deployedAt?: Date;
  scheduledFor?: Date;
  effectiveness?: number;
  confidenceScore: number;
  estimatedTimeSaved: number;
  createdBy: string;
  lastModifiedBy?: string;
  lastModified?: Date;
  version: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'user';
  department: string;
  avatar?: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notifications: {
    email: boolean;
    inApp: boolean;
    slack: boolean;
  };
  defaultKitComponents: string[];
  approvalWorkflow: boolean;
}

export interface KitTemplate {
  id: string;
  name: string;
  description: string;
  alertType: AlertType;
  components: string[];
  isDefault: boolean;
  createdBy: string;
  createdAt: Date;
  usageCount: number;
}

export interface Integration {
  id: string;
  name: string;
  type: 'crm' | 'email' | 'analytics' | 'communication';
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: Date;
  config: Record<string, any>;
}

export interface Analytics {
  totalKitsGenerated: number;
  averageGenerationTime: number;
  successRate: number;
  timeSaved: number;
  mostCommonTriggers: Array<{
    type: AlertType;
    count: number;
    successRate: number;
  }>;
  performanceByWeek: Array<{
    week: string;
    kitsGenerated: number;
    successRate: number;
  }>;
  effectivenessByType: Array<{
    type: AlertType;
    averageEffectiveness: number;
    count: number;
  }>;
}

export interface KitGenerationStep {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'error';
  progress: number;
  estimatedTimeRemaining?: number;
}

export interface NotificationSettings {
  alertThresholds: {
    critical: boolean;
    high: boolean;
    medium: boolean;
    low: boolean;
  };
  channels: {
    email: boolean;
    inApp: boolean;
    slack: boolean;
  };
  frequency: 'immediate' | 'hourly' | 'daily' | 'weekly';
}

export interface DashboardKPI {
  id: string;
  label: string;
  value: number | string;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  format: 'number' | 'percentage' | 'currency' | 'time';
  icon?: string;
}