export interface User {
  id: string;
  name: string;
  email: string;
  role: 'manager';
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
  message?: string;
}

