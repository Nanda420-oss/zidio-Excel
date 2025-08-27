export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: string;
  lastLogin: string;
}

export interface FileUpload {
  id: string;
  userId: string;
  fileName: string;
  uploadDate: string;
  dataPreview: Record<string, any>[];
  columns: string[];
  analysisCount: number;
}

export interface ChartAnalysis {
  id: string;
  userId: string;
  fileId: string;
  fileName: string;
  chartType: 'line' | 'bar' | 'pie' | 'scatter';
  xAxis: string;
  yAxis: string;
  createdAt: string;
  chartData: any;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}