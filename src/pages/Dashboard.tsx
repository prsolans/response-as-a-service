import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { AlertTriangle, TrendingUp, Clock, Package, Plus, ArrowRight } from 'lucide-react';
import { mockDashboardKPIs, allAlerts, allResponseKits } from '../data/mockData';

export const Dashboard: React.FC = () => {
  const activeAlerts = allAlerts.filter(alert => alert.isActive);
  const criticalAlerts = activeAlerts.filter(alert => alert.severity === 'critical');
  const recentKits = allResponseKits.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Welcome back! Here's what's happening with your response automation.
          </p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />}>
          Generate Kit
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mockDashboardKPIs.map((kpi) => (
          <Card key={kpi.id} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {kpi.label}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {kpi.value}
                </p>
              </div>
              <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                {kpi.icon === 'AlertTriangle' && <AlertTriangle className="h-6 w-6 text-primary-600" />}
                {kpi.icon === 'Package' && <Package className="h-6 w-6 text-primary-600" />}
                {kpi.icon === 'TrendingUp' && <TrendingUp className="h-6 w-6 text-primary-600" />}
                {kpi.icon === 'Clock' && <Clock className="h-6 w-6 text-primary-600" />}
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className={`font-medium ${
                kpi.changeType === 'increase' ? 'text-green-600' :
                kpi.changeType === 'decrease' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {kpi.changeType === 'increase' ? '+' : kpi.changeType === 'decrease' ? '-' : ''}
                {kpi.change}%
              </span>
              <span className="text-gray-500 dark:text-gray-400 ml-1">
                from last week
              </span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Active Alerts</span>
              <Badge variant="danger">{criticalAlerts.length} Critical</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeAlerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <Badge severity={alert.severity}>{alert.severity}</Badge>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {alert.account.name}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {alert.description}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Button variant="secondary" className="w-full">
                View All Alerts
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Response Kits */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Response Kits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentKits.map((kit) => (
                <div key={kit.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <Badge status={kit.status}>{kit.status}</Badge>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {kit.alert.account.name}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {kit.alert.type.replace('_', ' ')} • {kit.estimatedTimeSaved}h saved
                    </p>
                  </div>
                  <Button variant="ghost" size="sm">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Button variant="secondary" className="w-full">
                View Kit Library
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="primary" className="p-6 h-auto flex-col">
              <Package className="h-8 w-8 mb-2" />
              <span className="font-medium">Generate Response Kit</span>
              <span className="text-sm opacity-75">Create automated responses</span>
            </Button>
            <Button variant="secondary" className="p-6 h-auto flex-col">
              <AlertTriangle className="h-8 w-8 mb-2" />
              <span className="font-medium">Review Alerts</span>
              <span className="text-sm opacity-75">Check pending triggers</span>
            </Button>
            <Button variant="secondary" className="p-6 h-auto flex-col">
              <TrendingUp className="h-8 w-8 mb-2" />
              <span className="font-medium">View Analytics</span>
              <span className="text-sm opacity-75">Performance insights</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};