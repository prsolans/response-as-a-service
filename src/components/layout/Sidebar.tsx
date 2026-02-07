import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  AlertTriangle,
  Wand2,
  Library,
  BarChart3,
  Settings,
  Shield,
  Zap,
  Database
} from 'lucide-react';
import { clsx } from 'clsx';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Alerts', href: '/alerts', icon: AlertTriangle },
  { name: 'Salesforce Alerts', href: '/salesforce-alerts', icon: Database },
  { name: 'Salesforce Setup', href: '/salesforce-setup', icon: Settings },
  { name: 'Generator', href: '/generator', icon: Wand2 },
  { name: 'Kit Library', href: '/library', icon: Library },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Admin', href: '/admin', icon: Shield },
  { name: 'Settings', href: '/settings', icon: Settings },
];

interface SidebarProps {
  isCollapsed: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed }) => {
  return (
    <div className={clsx(
      'flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-all duration-300',
      isCollapsed ? 'w-16' : 'w-64'
    )}>
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Zap className="h-8 w-8 text-primary-600" />
          </div>
          {!isCollapsed && (
            <div className="ml-3">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                ResponseAI
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Smart Response Automation
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              clsx(
                'sidebar-link',
                isActive && 'active',
                isCollapsed ? 'justify-center px-2' : ''
              )
            }
            title={isCollapsed ? item.name : undefined}
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            {!isCollapsed && (
              <span className="ml-3 font-medium">{item.name}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Collapse indicator */}
      {!isCollapsed && (
        <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
            <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
            All systems operational
          </div>
        </div>
      )}
    </div>
  );
};