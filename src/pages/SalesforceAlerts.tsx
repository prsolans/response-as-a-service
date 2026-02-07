import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
  Database,
  RefreshCw,
  Settings,
  TrendingDown,
  AlertTriangle,
  Users,
  DollarSign,
  Clock,
  Target,
  ExternalLink,
  Loader,
  Edit3,
  Trash2,
  Save,
  X,
  Plus,
  Eye,
  EyeOff,
  Play,
  Pause
} from 'lucide-react';
import { SALESFORCE_ALERT_RULES, SalesforceAlertRule } from '../types/salesforce';
import { Alert } from '../types';
import { SalesforceExternalAuth } from '../services/salesforceExternalAuth';
import { SalesforceAPI } from '../services/salesforceAPI';

// Mock Salesforce-generated alerts for demo
const mockSalesforceAlerts: Alert[] = [
  {
    id: 'sf-opp-001',
    type: 'deal_stuck',
    severity: 'high',
    account: {
      id: 'sf-acc-001',
      name: 'Enterprise Corp',
      mrr: 180000,
      healthScore: 65,
      csm: 'Sarah Johnson',
      industry: 'Technology',
      employeeCount: 2500,
      lastActivity: new Date('2024-01-10'),
      riskFactors: ['Stuck in Proposal stage', 'No activity for 23 days'],
      nextRenewal: new Date('2024-08-15'),
      tier: 'enterprise'
    },
    triggerDate: new Date('2024-01-18'),
    score: 78,
    indicators: ['Amount: $180,000 (above threshold)', 'StageName: 23 days ago'],
    description: 'Enterprise Expansion Deal ($180,000) has been stuck in Proposal stage',
    isActive: true,
    assignedTo: 'sarah.johnson@company.com'
  },
  {
    id: 'sf-opp-002',
    type: 'churn_risk',
    severity: 'critical',
    account: {
      id: 'sf-acc-002',
      name: 'TechFlow Solutions',
      mrr: 45000,
      healthScore: 35,
      csm: 'Mike Chen',
      industry: 'Software',
      employeeCount: 150,
      lastActivity: new Date('2024-01-05'),
      riskFactors: ['Low renewal probability: 45%'],
      nextRenewal: new Date('2024-03-30'),
      tier: 'mid-market'
    },
    triggerDate: new Date('2024-01-18'),
    score: 85,
    indicators: ['Probability: 45% (below threshold)', 'CloseDate: 71 days away'],
    description: 'TechFlow Solutions renewal at risk with 45% probability',
    isActive: true,
    assignedTo: 'mike.chen@company.com'
  },
  {
    id: 'sf-opp-003',
    type: 'competitor_threat',
    severity: 'medium',
    account: {
      id: 'sf-acc-003',
      name: 'Digital Dynamics',
      mrr: 25000,
      healthScore: 70,
      csm: 'Lisa Rodriguez',
      industry: 'Marketing',
      employeeCount: 75,
      lastActivity: new Date('2024-01-16'),
      riskFactors: ['Competing against Microsoft'],
      nextRenewal: new Date('2024-11-20'),
      tier: 'mid-market'
    },
    triggerDate: new Date('2024-01-17'),
    score: 62,
    indicators: ['Competitor__c: Microsoft (identified)', 'StageName: Negotiation'],
    description: 'Digital Dynamics evaluating Microsoft as alternative',
    isActive: true,
    assignedTo: 'lisa.rodriguez@company.com'
  }
];

const salesforceStats = {
  connectedOrgs: 3,
  activeRules: SALESFORCE_ALERT_RULES.filter(r => r.enabled).length,
  alertsToday: 12,
  syncStatus: 'Connected',
  lastSync: new Date('2024-01-18T10:30:00')
};

export const SalesforceAlerts: React.FC = () => {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRule, setSelectedRule] = useState<string>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'unknown'>('unknown');
  const [error, setError] = useState<string | null>(null);
  const [showRulesManager, setShowRulesManager] = useState(false);
  const [editingRule, setEditingRule] = useState<string | null>(null);
  const [alertRules, setAlertRules] = useState(SALESFORCE_ALERT_RULES);

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRule = selectedRule === 'all' ||
                       alertRules.find(r => r.id === selectedRule)?.alertType === alert.type;
    return matchesSearch && matchesRule;
  });

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const isAuthenticated = SalesforceExternalAuth.isAuthenticated();
      if (!isAuthenticated) {
        setConnectionStatus('disconnected');
        setError('Not connected to Salesforce. Please set up your connection first.');
        setIsLoading(false);
        return;
      }

      // Test connection and load data
      const connectionTest = await SalesforceExternalAuth.testConnection();
      if (connectionTest.success) {
        setConnectionStatus('connected');
        await loadAlerts();
      } else {
        setConnectionStatus('disconnected');
        setError(connectionTest.error || 'Connection test failed');
      }
    } catch (error) {
      setConnectionStatus('disconnected');
      setError(error instanceof Error ? error.message : 'Connection failed');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAlerts = async () => {
    try {
      const api = new SalesforceAPI();
      const liveAlerts = await api.generateAlerts();
      setAlerts(liveAlerts);
      setError(null);
    } catch (error) {
      console.error('Failed to load alerts:', error);
      setError(error instanceof Error ? error.message : 'Failed to load alerts');
      // Fallback to mock data
      setAlerts(mockSalesforceAlerts);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (connectionStatus === 'connected') {
        await loadAlerts();
      } else {
        await checkConnection();
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleConnect = () => {
    navigate('/salesforce-setup');
  };

  const getRuleIcon = (alertType: Alert['type']) => {
    switch (alertType) {
      case 'deal_stuck': return <Clock className="h-4 w-4" />;
      case 'churn_risk': return <TrendingDown className="h-4 w-4" />;
      case 'competitor_threat': return <Target className="h-4 w-4" />;
      case 'expansion_opportunity': return <TrendingDown className="h-4 w-4" />;
    }
  };

  const toggleRuleEnabled = (ruleId: string) => {
    setAlertRules(prev => prev.map(rule =>
      rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
    ));
  };

  const deleteRule = (ruleId: string) => {
    setAlertRules(prev => prev.filter(rule => rule.id !== ruleId));
  };

  const saveRule = (updatedRule: SalesforceAlertRule) => {
    setAlertRules(prev => prev.map(rule =>
      rule.id === updatedRule.id ? updatedRule : rule
    ));
    setEditingRule(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading Salesforce data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Connection Error */}
      {connectionStatus === 'disconnected' && (
        <Card className="border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
                <div>
                  <h3 className="font-medium text-orange-900 dark:text-orange-100">
                    Not Connected to Salesforce
                  </h3>
                  <p className="text-orange-700 dark:text-orange-300">
                    {error || 'Please set up your Salesforce connection to view real-time alerts.'}
                  </p>
                </div>
              </div>
              <Button onClick={handleConnect} icon={<ExternalLink className="h-4 w-4" />}>
                Setup Connection
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Database className="h-8 w-8 text-blue-600" />
            Salesforce Alerts
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {connectionStatus === 'connected'
              ? 'Real-time alerts generated from your Salesforce data'
              : 'Demo alerts (connect to Salesforce for live data)'
            }
          </p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={isRefreshing}
            icon={<RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />}
          >
            {isRefreshing ? 'Syncing...' : 'Refresh Data'}
          </Button>
          {connectionStatus === 'connected' ? (
            <Button
              onClick={() => setShowRulesManager(true)}
              icon={<Settings className="h-4 w-4" />}
            >
              Manage Alert Rules
            </Button>
          ) : (
            <Button onClick={handleConnect} icon={<ExternalLink className="h-4 w-4" />}>
              Connect to Salesforce
            </Button>
          )}
        </div>
      </div>

      {/* Connection Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Sync Status</p>
              <p className="text-lg font-semibold text-green-600">
                {salesforceStats.syncStatus}
              </p>
            </div>
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <Database className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Rules</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {salesforceStats.activeRules}
              </p>
            </div>
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <Settings className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Alerts Today</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {salesforceStats.alertsToday}
              </p>
            </div>
            <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Last Sync</p>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {salesforceStats.lastSync.toLocaleTimeString()}
              </p>
            </div>
            <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <RefreshCw className="h-5 w-5 text-gray-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardContent className="p-4">
            <Input
              placeholder="Search alerts, accounts, or descriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<Database className="h-4 w-4" />}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <select
              value={selectedRule}
              onChange={(e) => setSelectedRule(e.target.value)}
              className="input-field w-full"
            >
              <option value="all">All Alert Rules</option>
              {alertRules.map(rule => (
                <option key={rule.id} value={rule.id}>
                  {rule.name}
                </option>
              ))}
            </select>
          </CardContent>
        </Card>
      </div>

      {/* Alert Rules Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Active Salesforce Alert Rules</span>
            <Button
              size="sm"
              onClick={() => setShowRulesManager(true)}
              icon={<Settings className="h-4 w-4" />}
            >
              Manage Rules
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alertRules.filter(r => r.enabled).map(rule => (
              <div key={rule.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {getRuleIcon(rule.alertType)}
                    <span className="font-medium text-gray-900 dark:text-white">
                      {rule.name}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge severity={rule.severity}>{rule.severity}</Badge>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setEditingRule(rule.id)}
                      icon={<Edit3 className="h-3 w-3" />}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {rule.description}
                </p>
                <div className="text-xs text-gray-500 dark:text-gray-500 font-mono">
                  {rule.soqlQuery.split('FROM')[0]}FROM...
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Generated Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Generated Alerts ({filteredAlerts.length})</span>
            <Badge variant="info">
              From Salesforce Data
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredAlerts.map(alert => (
              <div key={alert.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Badge severity={alert.severity}>{alert.severity}</Badge>
                      <Badge variant="info">{alert.type.replace('_', ' ')}</Badge>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Score: {alert.score}/100
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                      {alert.account.name}
                    </h3>

                    <p className="text-gray-600 dark:text-gray-400 mb-3">
                      {alert.description}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                      <div className="flex items-center space-x-2">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="text-sm">MRR: ${alert.account.mrr.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <TrendingDown className="h-4 w-4 text-orange-600" />
                        <span className="text-sm">Health: {alert.account.healthScore}/100</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-blue-600" />
                        <span className="text-sm">CSM: {alert.account.csm}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      {alert.indicators.map((indicator, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200"
                        >
                          {indicator}
                        </span>
                      ))}
                    </div>

                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      Triggered: {alert.triggerDate.toLocaleDateString()} •
                      Assigned to: {alert.assignedTo}
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2 ml-4">
                    <Button size="sm">
                      Generate Response Kit
                    </Button>
                    <Button variant="secondary" size="sm">
                      View in Salesforce
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Alert Rules Manager Modal */}
      {showRulesManager && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Alert Rules Manager
              </h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowRulesManager(false)}
                icon={<X className="h-4 w-4" />}
              />
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-8rem)]">
              <div className="space-y-6">

                {/* Rules Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Total Rules</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {alertRules.length}
                        </p>
                      </div>
                      <Settings className="h-8 w-8 text-blue-600" />
                    </div>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Active Rules</p>
                        <p className="text-2xl font-bold text-green-600">
                          {alertRules.filter(r => r.enabled).length}
                        </p>
                      </div>
                      <Play className="h-8 w-8 text-green-600" />
                    </div>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Disabled Rules</p>
                        <p className="text-2xl font-bold text-gray-500">
                          {alertRules.filter(r => !r.enabled).length}
                        </p>
                      </div>
                      <Pause className="h-8 w-8 text-gray-500" />
                    </div>
                  </Card>
                </div>

                {/* Rules List */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      All Alert Rules
                    </h3>
                    <Button
                      size="sm"
                      icon={<Plus className="h-4 w-4" />}
                    >
                      Add New Rule
                    </Button>
                  </div>

                  {alertRules.map(rule => (
                    <Card key={rule.id} className="p-4">
                      <div className="space-y-4">

                        {/* Rule Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3">
                            <div className="flex items-center justify-center w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                              {getRuleIcon(rule.alertType)}
                            </div>
                            <div>
                              <h4 className="text-lg font-medium text-gray-900 dark:text-white">
                                {rule.name}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {rule.description}
                              </p>
                              <div className="flex items-center space-x-3 mt-1">
                                <Badge severity={rule.severity}>{rule.severity}</Badge>
                                <Badge variant="info">{rule.alertType.replace('_', ' ')}</Badge>
                                <span className="text-xs text-gray-500">
                                  ID: {rule.id}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant={rule.enabled ? "primary" : "secondary"}
                              onClick={() => toggleRuleEnabled(rule.id)}
                              icon={rule.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                            >
                              {rule.enabled ? 'Enabled' : 'Disabled'}
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setEditingRule(rule.id)}
                              icon={<Edit3 className="h-4 w-4" />}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => deleteRule(rule.id)}
                              icon={<Trash2 className="h-4 w-4" />}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>

                        {/* Rule Details */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                          {/* Conditions */}
                          <div>
                            <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                              Conditions
                            </h5>
                            <div className="space-y-2">
                              {rule.conditions.map((condition, index) => (
                                <div key={index} className="flex items-center space-x-2 text-sm">
                                  <span className="font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-xs">
                                    {condition.field}
                                  </span>
                                  <span className="text-gray-500">{condition.operator}</span>
                                  <span className="font-medium">
                                    {condition.value?.toString() || 'null'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* SOQL Query */}
                          <div>
                            <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                              SOQL Query
                            </h5>
                            <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-lg">
                              <code className="text-xs text-gray-700 dark:text-gray-300 break-all">
                                {rule.soqlQuery}
                              </code>
                            </div>
                          </div>
                        </div>

                        {/* Last Run Info */}
                        {rule.lastRunDate && (
                          <div className="text-xs text-gray-500 border-t border-gray-200 dark:border-gray-700 pt-2">
                            Last executed: {new Date(rule.lastRunDate).toLocaleString()}
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="secondary"
                onClick={() => setShowRulesManager(false)}
              >
                Close
              </Button>
              <Button>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};