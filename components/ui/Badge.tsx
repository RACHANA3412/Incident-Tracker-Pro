
import React from 'react';
import { Severity, Status } from '../../types';

interface BadgeProps {
  type: Severity | Status;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ type, children }) => {
  const getStyles = () => {
    switch (type) {
      case Severity.SEV1: return 'bg-red-100 text-red-800 border-red-200';
      case Severity.SEV2: return 'bg-orange-100 text-orange-800 border-orange-200';
      case Severity.SEV3: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case Severity.SEV4: return 'bg-blue-100 text-blue-800 border-blue-200';
      case Status.OPEN: return 'bg-purple-100 text-purple-800 border-purple-200';
      case Status.MITIGATED: return 'bg-blue-100 text-blue-800 border-blue-200';
      case Status.RESOLVED: return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStyles()}`}>
      {children}
    </span>
  );
};
