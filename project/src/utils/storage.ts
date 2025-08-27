import { FileUpload, ChartAnalysis, User } from '../types';

const STORAGE_KEYS = {
  FILES: 'excel_files',
  ANALYSES: 'chart_analyses',
  USERS: 'users_data',
};

export const saveFileUpload = (fileUpload: FileUpload): void => {
  const files = getFileUploads();
  files.push(fileUpload);
  localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(files));
};

export const getFileUploads = (userId?: string): FileUpload[] => {
  const files = JSON.parse(localStorage.getItem(STORAGE_KEYS.FILES) || '[]');
  return userId ? files.filter((f: FileUpload) => f.userId === userId) : files;
};

export const saveChartAnalysis = (analysis: ChartAnalysis): void => {
  const analyses = getChartAnalyses();
  analyses.push(analysis);
  localStorage.setItem(STORAGE_KEYS.ANALYSES, JSON.stringify(analyses));
};

export const getChartAnalyses = (userId?: string): ChartAnalysis[] => {
  const analyses = JSON.parse(localStorage.getItem(STORAGE_KEYS.ANALYSES) || '[]');
  return userId ? analyses.filter((a: ChartAnalysis) => a.userId === userId) : analyses;
};

export const getAnalyticsStats = () => {
  const files = getFileUploads();
  const analyses = getChartAnalyses();
  const users = JSON.parse(localStorage.getItem('demo_users') || '[]');
  
  return {
    totalUploads: files.length,
    totalAnalyses: analyses.length,
    totalUsers: users.length + 2, // Demo users
    avgAnalysesPerFile: files.length > 0 ? analyses.length / files.length : 0,
    mostUsedChartType: getMostUsedChartType(analyses),
    recentActivity: getRecentActivity(files, analyses),
  };
};

const getMostUsedChartType = (analyses: ChartAnalysis[]): string => {
  const typeCount = analyses.reduce((acc, analysis) => {
    acc[analysis.chartType] = (acc[analysis.chartType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return Object.keys(typeCount).reduce((a, b) => 
    typeCount[a] > typeCount[b] ? a : b, 'line'
  );
};

const getRecentActivity = (files: FileUpload[], analyses: ChartAnalysis[]) => {
  const activities = [
    ...files.map(f => ({ type: 'upload', date: f.uploadDate, item: f.fileName })),
    ...analyses.map(a => ({ type: 'analysis', date: a.createdAt, item: a.fileName })),
  ];
  
  return activities
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
};