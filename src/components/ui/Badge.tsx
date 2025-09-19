import React from 'react';
import { clsx } from 'clsx';
import { AlertSeverity, KitStatus } from '../../types';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  severity?: AlertSeverity;
  status?: KitStatus;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  severity,
  status,
  size = 'md',
  className
}) => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full';

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-0.5'
  };

  // Use severity-specific classes if provided
  if (severity) {
    const severityClasses = {
      critical: 'badge-critical',
      high: 'badge-high',
      medium: 'badge-medium',
      low: 'badge-low'
    };

    return (
      <span className={clsx(baseClasses, severityClasses[severity], sizeClasses[size], className)}>
        {children}
      </span>
    );
  }

  // Use status-specific classes if provided
  if (status) {
    const statusClasses = {
      generating: 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400',
      draft: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300',
      deployed: 'badge-success',
      scheduled: 'badge-pending',
      archived: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
    };

    return (
      <span className={clsx(baseClasses, statusClasses[status], sizeClasses[size], className)}>
        {children}
      </span>
    );
  }

  // Use variant classes
  const variantClasses = {
    default: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300',
    success: 'badge-success',
    warning: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400',
    danger: 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400',
    info: 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400'
  };

  return (
    <span className={clsx(baseClasses, variantClasses[variant], sizeClasses[size], className)}>
      {children}
    </span>
  );
};