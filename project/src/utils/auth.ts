import { User, LoginCredentials } from '../types';

// Demo users for authentication
const DEMO_USERS: User[] = [
  {
    id: '1',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin',
    createdAt: '2024-01-01T00:00:00Z',
    lastLogin: new Date().toISOString(),
  },
  {
    id: '2',
    email: 'user@example.com',
    name: 'John Doe',
    role: 'user',
    createdAt: '2024-01-15T00:00:00Z',
    lastLogin: new Date().toISOString(),
  },
];

export const authenticateUser = async (credentials: LoginCredentials): Promise<{ user: User; token: string } | null> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const user = DEMO_USERS.find(u => u.email === credentials.email);
  
  if (user && (credentials.password === 'admin123' || credentials.password === 'user123')) {
    const token = generateMockJWT(user);
    user.lastLogin = new Date().toISOString();
    return { user, token };
  }
  
  return null;
};

export const generateMockJWT = (user: User): string => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({
    userId: user.id,
    email: user.email,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 86400, // 24 hours
  }));
  const signature = btoa(`mock-signature-${user.id}`);
  
  return `${header}.${payload}.${signature}`;
};

export const validateToken = (token: string): User | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = JSON.parse(atob(parts[1]));
    const now = Math.floor(Date.now() / 1000);
    
    if (payload.exp < now) return null;
    
    const user = DEMO_USERS.find(u => u.id === payload.userId);
    return user || null;
  } catch {
    return null;
  }
};

export const logout = (): void => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
};