import React from 'react';
import { Users, Upload, BarChart3, TrendingUp, Calendar, Activity } from 'lucide-react';
import { getAnalyticsStats } from '../../utils/storage';

export const AdminDashboard: React.FC = () => {
  const stats = getAnalyticsStats();

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      change: '+12%',
    },
    {
      title: 'Files Uploaded',
      value: stats.totalUploads,
      icon: Upload,
      color: 'bg-green-500',
      change: '+8%',
    },
    {
      title: 'Charts Created',
      value: stats.totalAnalyses,
      icon: BarChart3,
      color: 'bg-purple-500',
      change: '+23%',
    },
    {
      title: 'Avg Charts/File',
      value: stats.avgAnalysesPerFile.toFixed(1),
      icon: TrendingUp,
      color: 'bg-orange-500',
      change: '+5%',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-green-600 font-medium">{stat.change}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.color}`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Most Used Chart Type</h3>
          <div className="text-center py-8">
            <BarChart3 className="h-16 w-16 text-blue-600 mx-auto mb-4" />
            <p className="text-2xl font-bold text-gray-900 capitalize">{stats.mostUsedChartType}</p>
            <p className="text-sm text-gray-500">Most popular visualization</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {stats.recentActivity.length === 0 ? (
              <div className="text-center py-4">
                <Activity className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No recent activity</p>
              </div>
            ) : (
              stats.recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${
                    activity.type === 'upload' ? 'bg-green-100' : 'bg-blue-100'
                  }`}>
                    {activity.type === 'upload' ? (
                      <Upload className={`h-4 w-4 ${
                        activity.type === 'upload' ? 'text-green-600' : 'text-blue-600'
                      }`} />
                    ) : (
                      <BarChart3 className="h-4 w-4 text-blue-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.type === 'upload' ? 'File uploaded' : 'Chart created'}
                    </p>
                    <p className="text-xs text-gray-500">{activity.item}</p>
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(activity.date).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="bg-blue-100 p-4 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <h4 className="font-semibold text-gray-900">User Management</h4>
            <p className="text-sm text-gray-600">Monitor and manage platform users</p>
          </div>
          <div className="text-center">
            <div className="bg-green-100 p-4 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
              <Upload className="h-8 w-8 text-green-600" />
            </div>
            <h4 className="font-semibold text-gray-900">File Analytics</h4>
            <p className="text-sm text-gray-600">Track upload patterns and usage</p>
          </div>
          <div className="text-center">
            <div className="bg-purple-100 p-4 rounded-full w-16 h-16 mx-auto mb-3 flex items-center justify-center">
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
            <h4 className="font-semibold text-gray-900">Chart Insights</h4>
            <p className="text-sm text-gray-600">Analyze visualization preferences</p>
          </div>
        </div>
      </div>
    </div>
  );
};