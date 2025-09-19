import {
  Account,
  Alert,
  ResponseKit,
  User,
  KitTemplate,
  Analytics,
  DashboardKPI,
  AlertType,
  AlertSeverity,
  KitStatus
} from '../types';

// Helper function to generate random dates
const randomDate = (start: Date, end: Date): Date => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Helper function to get random item from array
const randomItem = <T>(array: T[]): T => array[Math.floor(Math.random() * array.length)];

// Helper function to get random number in range
const randomInRange = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;

// Mock Accounts Data
export const mockAccounts: Account[] = [
  {
    id: 'acc-1',
    name: 'TechFlow Solutions',
    mrr: 45000,
    healthScore: 72,
    csm: 'Sarah Johnson',
    industry: 'Technology',
    employeeCount: 250,
    lastActivity: new Date('2024-01-15'),
    riskFactors: ['Decreased usage', 'Support tickets increased'],
    nextRenewal: new Date('2024-06-01'),
    tier: 'enterprise'
  },
  {
    id: 'acc-2',
    name: 'GlobeRetail Corp',
    mrr: 28000,
    healthScore: 45,
    csm: 'Mike Chen',
    industry: 'Retail',
    employeeCount: 150,
    lastActivity: new Date('2024-01-10'),
    riskFactors: ['No product adoption', 'Contract up for renewal'],
    nextRenewal: new Date('2024-03-15'),
    tier: 'mid-market'
  },
  {
    id: 'acc-3',
    name: 'FinanceFirst Bank',
    mrr: 95000,
    healthScore: 88,
    csm: 'Lisa Rodriguez',
    industry: 'Financial Services',
    employeeCount: 800,
    lastActivity: new Date('2024-01-18'),
    riskFactors: [],
    nextRenewal: new Date('2024-09-30'),
    tier: 'enterprise'
  },
  {
    id: 'acc-4',
    name: 'HealthCare Plus',
    mrr: 12000,
    healthScore: 35,
    csm: 'David Park',
    industry: 'Healthcare',
    employeeCount: 75,
    lastActivity: new Date('2024-01-05'),
    riskFactors: ['Budget constraints', 'Key contact left'],
    nextRenewal: new Date('2024-04-20'),
    tier: 'smb'
  },
  {
    id: 'acc-5',
    name: 'EduTech Academy',
    mrr: 18500,
    healthScore: 92,
    csm: 'Jennifer Walsh',
    industry: 'Education',
    employeeCount: 120,
    lastActivity: new Date('2024-01-17'),
    riskFactors: [],
    nextRenewal: new Date('2024-08-15'),
    tier: 'mid-market'
  }
];

// Generate more accounts programmatically
const generateAccounts = (count: number): Account[] => {
  const companies = [
    'DataDrive Systems', 'CloudFirst Technologies', 'InnovateLab Inc', 'ScaleUp Dynamics',
    'NextGen Solutions', 'AgileWorks Corp', 'FutureFlow Systems', 'SmartOps LLC',
    'DigitalForge Co', 'TechPioneer Group', 'RapidScale Inc', 'EliteOps Systems',
    'VisionaryTech Ltd', 'ModernStack Corp', 'IntegrationHub Pro', 'DevFlow Solutions',
    'CodeCraft Industries', 'SystemsEdge LLC', 'TechNova Group', 'QuantumLeap Corp'
  ];

  const industries = ['Technology', 'Healthcare', 'Finance', 'Retail', 'Manufacturing', 'Education', 'Media'];
  const csms = ['Sarah Johnson', 'Mike Chen', 'Lisa Rodriguez', 'David Park', 'Jennifer Walsh', 'Alex Kim', 'Rachel Green'];
  const tiers: Account['tier'][] = ['enterprise', 'mid-market', 'smb'];

  return Array.from({ length: count }, (_, i) => {
    const tier = randomItem(tiers);
    const baseIndex = mockAccounts.length + i;

    return {
      id: `acc-${baseIndex + 1}`,
      name: `${randomItem(companies)} ${baseIndex + 1}`,
      mrr: tier === 'enterprise' ? randomInRange(50000, 200000) :
           tier === 'mid-market' ? randomInRange(15000, 50000) :
           randomInRange(2000, 15000),
      healthScore: randomInRange(20, 95),
      csm: randomItem(csms),
      industry: randomItem(industries),
      employeeCount: tier === 'enterprise' ? randomInRange(500, 5000) :
                    tier === 'mid-market' ? randomInRange(100, 500) :
                    randomInRange(10, 100),
      lastActivity: randomDate(new Date('2023-12-01'), new Date('2024-01-18')),
      riskFactors: Math.random() > 0.6 ? [randomItem(['Low usage', 'Support issues', 'Budget concerns', 'Key contact change'])] : [],
      nextRenewal: randomDate(new Date('2024-02-01'), new Date('2024-12-31')),
      tier
    };
  });
};

export const allAccounts = [...mockAccounts, ...generateAccounts(45)];

// Mock Alerts Data
export const mockAlerts: Alert[] = [
  {
    id: 'alert-1',
    type: 'churn_risk',
    severity: 'critical',
    account: mockAccounts[1], // GlobeRetail Corp
    triggerDate: new Date('2024-01-18'),
    score: 85,
    indicators: ['Health score dropped 30%', 'No logins in 14 days', 'Support tickets increased'],
    description: 'Customer showing strong churn signals with declining engagement',
    isActive: true,
    assignedTo: 'Mike Chen'
  },
  {
    id: 'alert-2',
    type: 'deal_stuck',
    severity: 'high',
    account: mockAccounts[3], // HealthCare Plus
    triggerDate: new Date('2024-01-17'),
    score: 72,
    indicators: ['Deal stage unchanged for 21 days', 'No stakeholder engagement'],
    description: 'Enterprise deal stalled in negotiation phase',
    isActive: true,
    assignedTo: 'David Park'
  },
  {
    id: 'alert-3',
    type: 'competitor_threat',
    severity: 'medium',
    account: mockAccounts[0], // TechFlow Solutions
    triggerDate: new Date('2024-01-16'),
    score: 58,
    indicators: ['Competitor mentioned in support ticket', 'Pricing questions increased'],
    description: 'Customer evaluating competitor alternatives',
    isActive: true,
    assignedTo: 'Sarah Johnson'
  }
];

// Generate more alerts
const generateAlerts = (count: number): Alert[] => {
  const alertTypes: AlertType[] = ['churn_risk', 'deal_stuck', 'competitor_threat', 'expansion_opportunity'];
  const severities: AlertSeverity[] = ['critical', 'high', 'medium', 'low'];

  return Array.from({ length: count }, (_, i) => {
    const account = randomItem(allAccounts);
    const type = randomItem(alertTypes);
    const severity = randomItem(severities);

    return {
      id: `alert-${mockAlerts.length + i + 1}`,
      type,
      severity,
      account,
      triggerDate: randomDate(new Date('2024-01-01'), new Date('2024-01-18')),
      score: randomInRange(30, 95),
      indicators: [
        randomItem(['Health score declined', 'Usage decreased', 'Support tickets up', 'No recent activity']),
        randomItem(['Contract renewal approaching', 'Key contact change', 'Budget concerns', 'Competitor evaluation'])
      ],
      description: `${type.replace('_', ' ')} detected for ${account.name}`,
      isActive: Math.random() > 0.2,
      assignedTo: account.csm
    };
  });
};

export const allAlerts = [...mockAlerts, ...generateAlerts(17)];

// Mock Response Kits
export const mockResponseKits: ResponseKit[] = [
  {
    id: 'kit-1',
    alert: mockAlerts[0],
    status: 'deployed',
    components: {
      emails: [
        {
          id: 'email-1',
          subject: 'Let\'s reconnect - Your success is our priority',
          previewText: 'We noticed some changes in your account activity...',
          htmlContent: '<p>Dear {{customer_name}}, We value our partnership...</p>',
          recipient: 'customer',
          template: 'churn_prevention',
          variables: { customer_name: 'GlobeRetail Corp' },
          estimatedReadTime: 2
        }
      ],
      offers: [
        {
          id: 'offer-1',
          title: '20% Discount on Annual Plan',
          description: 'Special retention offer for valued customers',
          discountPercentage: 20,
          validUntil: new Date('2024-03-01'),
          terms: ['Valid for annual subscriptions only', 'Cannot be combined with other offers'],
          approvalRequired: true,
          offerType: 'discount'
        }
      ],
      tasks: [
        {
          id: 'task-1',
          title: 'Schedule customer success call',
          description: 'Reach out within 24 hours to discuss account health',
          assignee: 'Mike Chen',
          dueDate: new Date('2024-01-19'),
          priority: 'high',
          status: 'completed',
          estimatedHours: 1
        }
      ],
      battleCards: [],
      brief: {
        id: 'brief-1',
        title: 'GlobeRetail Churn Risk Response Brief',
        type: 'brief',
        content: 'Executive summary of churn risk situation and recommended actions...',
        sections: [
          {
            id: 'section-1',
            title: 'Situation Overview',
            content: 'Customer showing declining engagement metrics...',
            order: 1
          }
        ],
        wordCount: 750,
        estimatedReadTime: 3
      }
    },
    generatedAt: new Date('2024-01-18T10:30:00'),
    deployedAt: new Date('2024-01-18T11:15:00'),
    effectiveness: 78,
    confidenceScore: 85,
    estimatedTimeSaved: 4.5,
    createdBy: 'AI Assistant',
    version: 1
  }
];

// Generate more response kits
const generateResponseKits = (count: number): ResponseKit[] => {
  const statuses: KitStatus[] = ['generating', 'draft', 'deployed', 'scheduled'];

  return Array.from({ length: count }, (_, i) => {
    const alert = randomItem(allAlerts);
    const status = randomItem(statuses);
    const generatedAt = randomDate(new Date('2024-01-01'), new Date('2024-01-18'));

    return {
      id: `kit-${mockResponseKits.length + i + 1}`,
      alert,
      status,
      components: {
        emails: [],
        offers: [],
        tasks: [],
        battleCards: [],
        brief: {
          id: `brief-${i + 2}`,
          title: `${alert.account.name} Response Brief`,
          type: 'brief',
          content: 'Generated response brief content...',
          sections: [],
          wordCount: randomInRange(400, 1200),
          estimatedReadTime: randomInRange(2, 6)
        }
      },
      generatedAt,
      deployedAt: status === 'deployed' ? new Date(generatedAt.getTime() + 3600000) : undefined,
      effectiveness: status === 'deployed' ? randomInRange(45, 95) : undefined,
      confidenceScore: randomInRange(70, 95),
      estimatedTimeSaved: randomInRange(2, 8),
      createdBy: 'AI Assistant',
      version: 1
    };
  });
};

export const allResponseKits = [...mockResponseKits, ...generateResponseKits(29)];

// Mock Analytics Data
export const mockAnalytics: Analytics = {
  totalKitsGenerated: 127,
  averageGenerationTime: 45, // seconds
  successRate: 82.5,
  timeSaved: 412, // hours
  mostCommonTriggers: [
    { type: 'churn_risk', count: 45, successRate: 78 },
    { type: 'deal_stuck', count: 32, successRate: 85 },
    { type: 'competitor_threat', count: 28, successRate: 71 },
    { type: 'expansion_opportunity', count: 22, successRate: 89 }
  ],
  performanceByWeek: [
    { week: '2024-W01', kitsGenerated: 12, successRate: 75 },
    { week: '2024-W02', kitsGenerated: 18, successRate: 82 },
    { week: '2024-W03', kitsGenerated: 15, successRate: 88 }
  ],
  effectivenessByType: [
    { type: 'churn_risk', averageEffectiveness: 76, count: 45 },
    { type: 'deal_stuck', averageEffectiveness: 83, count: 32 },
    { type: 'competitor_threat', averageEffectiveness: 69, count: 28 },
    { type: 'expansion_opportunity', averageEffectiveness: 91, count: 22 }
  ]
};

// Mock Dashboard KPIs
export const mockDashboardKPIs: DashboardKPI[] = [
  {
    id: 'kpi-1',
    label: 'Active Alerts',
    value: 23,
    change: 15,
    changeType: 'increase',
    format: 'number',
    icon: 'AlertTriangle'
  },
  {
    id: 'kpi-2',
    label: 'Kits Generated',
    value: 127,
    change: 8.5,
    changeType: 'increase',
    format: 'number',
    icon: 'Package'
  },
  {
    id: 'kpi-3',
    label: 'Success Rate',
    value: '82.5%',
    change: 3.2,
    changeType: 'increase',
    format: 'percentage',
    icon: 'TrendingUp'
  },
  {
    id: 'kpi-4',
    label: 'Time Saved',
    value: '412h',
    change: 12.8,
    changeType: 'increase',
    format: 'time',
    icon: 'Clock'
  }
];

// Mock Users
export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Alex Thompson',
    email: 'alex@company.com',
    role: 'admin',
    department: 'Customer Success',
    preferences: {
      theme: 'system',
      notifications: { email: true, inApp: true, slack: false },
      defaultKitComponents: ['emails', 'tasks', 'brief'],
      approvalWorkflow: true
    }
  }
];

// Mock Kit Templates
export const mockKitTemplates: KitTemplate[] = [
  {
    id: 'template-1',
    name: 'Churn Prevention Kit',
    description: 'Complete response package for at-risk customers',
    alertType: 'churn_risk',
    components: ['emails', 'offers', 'tasks', 'brief'],
    isDefault: true,
    createdBy: 'System',
    createdAt: new Date('2024-01-01'),
    usageCount: 45
  },
  {
    id: 'template-2',
    name: 'Deal Acceleration Kit',
    description: 'Resources to move stalled deals forward',
    alertType: 'deal_stuck',
    components: ['presentation', 'battleCards', 'tasks'],
    isDefault: true,
    createdBy: 'System',
    createdAt: new Date('2024-01-01'),
    usageCount: 32
  }
];