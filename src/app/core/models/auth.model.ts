export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'operator';
}

export interface AuthSession {
  token: string;
  user: AuthUser;
  expiresAt: string;
}

