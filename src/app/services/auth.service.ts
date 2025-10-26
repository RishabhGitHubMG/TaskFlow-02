import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { User, AuthUser } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly AUTH_STORAGE_KEY = 'auth_user';
  private readonly USERS_STORAGE_KEY = 'app_users';
  private readonly CURRENT_USER_ID_KEY = 'current_user_id';

  currentUser = signal<User | null>(null);
  isAuthenticated = signal(false);

  constructor(private router: Router) {
    this.loadCurrentUser();
  }

  private loadCurrentUser(): void {
    const userId = localStorage.getItem(this.CURRENT_USER_ID_KEY);
    if (userId) {
      const users = this.getAllUsers();
      const user = users.find(u => u.id === userId);
      if (user) {
        this.currentUser.set(user);
        this.isAuthenticated.set(true);
      } else {
        this.logout();
      }
    }
  }

  private getAllUsers(): AuthUser[] {
    const data = localStorage.getItem(this.USERS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  private saveAllUsers(users: AuthUser[]): void {
    localStorage.setItem(this.USERS_STORAGE_KEY, JSON.stringify(users));
  }

  register(email: string, password: string, fullName: string): { success: boolean; message: string } {
    const users = this.getAllUsers();

    if (users.some(u => u.email === email)) {
      return { success: false, message: 'Email already exists' };
    }

    if (password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters' };
    }

    const newUser: AuthUser = {
      id: this.generateId(),
      email,
      fullName,
      password,
      createdAt: Date.now()
    };

    users.push(newUser);
    this.saveAllUsers(users);

    return { success: true, message: 'Registration successful' };
  }

  login(email: string, password: string): { success: boolean; message: string; user?: User } {
    const users = this.getAllUsers();
    const user = users.find(u => u.email === email);

    if (!user) {
      return { success: false, message: 'User not found' };
    }

    if (user.password !== password) {
      return { success: false, message: 'Invalid password' };
    }

    const userWithoutPassword: User = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      profilePhoto: user.profilePhoto,
      createdAt: user.createdAt
    };

    localStorage.setItem(this.CURRENT_USER_ID_KEY, user.id);
    this.currentUser.set(userWithoutPassword);
    this.isAuthenticated.set(true);

    return { success: true, message: 'Login successful', user: userWithoutPassword };
  }

  logout(): void {
    localStorage.removeItem(this.CURRENT_USER_ID_KEY);
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  updateProfile(fullName: string, profilePhoto?: string): { success: boolean; message: string } {
    const user = this.currentUser();
    if (!user) {
      return { success: false, message: 'No user logged in' };
    }

    const users = this.getAllUsers();
    const userIndex = users.findIndex(u => u.id === user.id);

    if (userIndex === -1) {
      return { success: false, message: 'User not found' };
    }

    users[userIndex].fullName = fullName;
    if (profilePhoto) {
      users[userIndex].profilePhoto = profilePhoto;
    }

    this.saveAllUsers(users);

    const updatedUser: User = {
      ...user,
      fullName,
      profilePhoto: profilePhoto || user.profilePhoto
    };

    this.currentUser.set(updatedUser);
    localStorage.setItem(this.CURRENT_USER_ID_KEY, user.id);

    return { success: true, message: 'Profile updated successfully' };
  }

  changeEmail(newEmail: string, password: string): { success: boolean; message: string } {
    const user = this.currentUser();
    if (!user) {
      return { success: false, message: 'No user logged in' };
    }

    const users = this.getAllUsers();
    const authUser = users.find(u => u.id === user.id);

    if (!authUser) {
      return { success: false, message: 'User not found' };
    }

    if (authUser.password !== password) {
      return { success: false, message: 'Invalid password' };
    }

    if (users.some(u => u.email === newEmail && u.id !== user.id)) {
      return { success: false, message: 'Email already in use' };
    }

    authUser.email = newEmail;
    this.saveAllUsers(users);

    const updatedUser: User = { ...user, email: newEmail };
    this.currentUser.set(updatedUser);

    return { success: true, message: 'Email updated successfully' };
  }

  private generateId(): string {
    return 'user_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }
}
