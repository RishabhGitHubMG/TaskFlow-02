export interface User {
  id: string;
  email: string;
  fullName: string;
  profilePhoto?: string;
  createdAt: number;
}

export interface AuthUser extends User {
  password: string;
}
