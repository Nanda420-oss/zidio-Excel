import React from 'react';
import { Upload, History, BarChart, Settings, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const { user } = useAuth();

  const userTabs = [
    { id: 'upload', label: 'Upload & Analyze', icon: Upload },
    { id: 'history', label: 'History', icon: History },
    { id: 'charts', label: 'Charts', icon: BarChart },
  ];

  const adminTabs = [
    ...userTabs,
    { id: 'admin', label: 'Admin Dashboard', icon: Settings },
    { id: 'users', label: 'User Management', icon: Users },
  ];

  const tabs = user?.role === 'admin' ? adminTabs : userTabs;

  return (
    <nav className="bg-gray-50 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};