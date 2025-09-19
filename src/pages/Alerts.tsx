import React, { useState } from 'react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Filter, Search, Zap } from 'lucide-react';
import { allAlerts } from '../data/mockData';
import { AlertSeverity, AlertType } from '../types';

export const Alerts: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<AlertSeverity | 'all'>('all');
  const [selectedType, setSelectedType] = useState<AlertType | 'all'>('all');

  const filteredAlerts = allAlerts.filter(alert => {
    const matchesSearch = alert.account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = selectedSeverity === 'all' || alert.severity === selectedSeverity;
    const matchesType = selectedType === 'all' || alert.type === selectedType;
    return matchesSearch && matchesSeverity && matchesType && alert.isActive;
  });

  const severityOptions: (AlertSeverity | 'all')[] = ['all', 'critical', 'high', 'medium', 'low'];
  const typeOptions: (AlertType | 'all')[] = ['all', 'churn_risk', 'deal_stuck', 'competitor_threat', 'expansion_opportunity'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Alerts & Triggers
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor and respond to business-critical triggers across your customer base.
          </p>
        </div>
        <Button>
          <Zap className="h-4 w-4 mr-2" />
          Bulk Generate Kits
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
            <div className="flex-1">
              <Input
                placeholder="Search alerts, accounts, or descriptions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={<Search className="h-4 w-4" />}
              />
            </div>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value as AlertSeverity | 'all')}
                className="input-field w-full sm:w-auto"
              >
                {severityOptions.map(severity => (
                  <option key={severity} value={severity}>
                    {severity === 'all' ? 'All Severities' : severity.charAt(0).toUpperCase() + severity.slice(1)}
                  </option>
                ))}
              </select>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as AlertType | 'all')}
                className="input-field w-full sm:w-auto"
              >
                {typeOptions.map(type => (
                  <option key={type} value={type}>
                    {type === 'all' ? 'All Types' : type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alert List */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => (
          <Card key={alert.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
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

                  <div className="flex flex-wrap gap-2 mb-3">
                    {alert.indicators.map((indicator, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                      >
                        {indicator}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 space-x-4">
                    <span>MRR: ${alert.account.mrr.toLocaleString()}</span>
                    <span>Health: {alert.account.healthScore}/100</span>
                    <span>CSM: {alert.assignedTo}</span>
                    <span>Triggered: {alert.triggerDate.toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex flex-col space-y-2 ml-4">
                  <Button size="sm">
                    Generate Kit
                  </Button>
                  <Button variant="secondary" size="sm">
                    View Details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAlerts.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Filter className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No alerts found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Try adjusting your search terms or filters to find what you're looking for.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};