import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div class="w-full max-w-5xl bg-gray-100 rounded-3xl shadow-2xl overflow-hidden">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 md:p-12">
          <!-- Left Illustration -->
          <div class="flex items-center justify-center">
            <div class="w-full h-96 md:h-full bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl flex items-center justify-center relative p-8">
              <!-- Stick figure illustration -->
              <svg class="w-full h-full max-w-xs" viewBox="0 0 300 300" fill="none">
                <!-- Head -->
                <circle cx="150" cy="80" r="35" fill="#f6c44a"/>
                <circle cx="140" cy="75" r="4" fill="#262626"/>
                <circle cx="160" cy="75" r="4" fill="#262626"/>
                <path d="M 145 85 Q 150 90 155 85" stroke="#262626" stroke-width="2" stroke-linecap="round"/>

                <!-- Body -->
                <line x1="150" y1="115" x2="150" y2="175" stroke="#262626" stroke-width="3" stroke-linecap="round"/>

                <!-- Left arm (curved) -->
                <path d="M 150 135 Q 120 130 110 160" stroke="#262626" stroke-width="3" stroke-linecap="round" fill="none"/>
                <line x1="100" y1="165" x2="85" y2="175" stroke="#8B6F47" stroke-width="4" stroke-linecap="round"/>

                <!-- Right arm (curved) -->
                <path d="M 150 135 Q 180 125 190 150" stroke="#262626" stroke-width="3" stroke-linecap="round" fill="none"/>
                <line x1="200" y1="145" x2="220" y2="130" stroke="#8B6F47" stroke-width="4" stroke-linecap="round"/>

                <!-- Left leg -->
                <line x1="150" y1="175" x2="130" y2="235" stroke="#262626" stroke-width="3" stroke-linecap="round"/>
                <circle cx="125" cy="245" r="8" fill="#8B6F47"/>

                <!-- Right leg -->
                <line x1="150" y1="175" x2="170" y2="235" stroke="#262626" stroke-width="3" stroke-linecap="round"/>
                <circle cx="175" cy="245" r="8" fill="#8B6F47"/>

                <!-- Floating icons -->
                <circle cx="80" cy="120" r="20" fill="#f6c44a" stroke="#d69c30" stroke-width="2"/>
                <path d="M 75 115 L 80 120 L 85 115" stroke="#d69c30" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

                <circle cx="240" cy="90" r="18" fill="#f6c44a" stroke="#d69c30" stroke-width="2"/>
                <text x="240" y="105" font-size="24" text-anchor="middle" font-weight="bold" fill="#d69c30">↓</text>

                <circle cx="95" cy="200" r="22" fill="#d69c30" stroke="#b67416" stroke-width="2"/>
                <path d="M 90 195 L 100 205 M 100 195 L 90 205" stroke="#b67416" stroke-width="2" stroke-linecap="round"/>

                <circle cx="200" cy="210" r="20" fill="#f6c44a" stroke="#d69c30" stroke-width="2"/>
                <path d="M 195 210 L 205 210 M 200 205 L 200 215 M 195 205 L 205 215 M 205 205 L 195 215" stroke="#d69c30" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </div>
          </div>

          <!-- Right Login/Register Form -->
          <div class="flex flex-col justify-center">
            <!-- Logo and Brand -->
            <div class="mb-12">
              <div class="flex items-center gap-3 mb-4">
                <div class="w-12 h-12 rounded-full bg-primary-500 flex items-center justify-center text-lg font-bold text-gray-900">
                  AZ
                </div>
              </div>
              <h1 class="font-serif text-4xl font-bold text-gray-900">Organizo</h1>
            </div>

            <!-- Error/Success Message -->
            <div *ngIf="message()" [class.bg-red-100]="!messageType()" [class.bg-green-100]="messageType()" class="mb-4 p-3 rounded-lg">
              <p [class.text-red-700]="!messageType()" [class.text-green-700]="messageType()" class="text-sm font-medium">{{ message() }}</p>
            </div>

            <!-- Login/Register Card -->
            <div class="bg-white rounded-2xl p-8 shadow-lg">
              <!-- Mode Toggle -->
              <div class="flex gap-2 mb-6">
                <button
                  (click)="toggleMode('login')"
                  [class.bg-primary-500]="mode() === 'login'"
                  [class.text-gray-900]="mode() === 'login'"
                  [class.border-2]="mode() !== 'login'"
                  [class.border-gray-700]="mode() !== 'login'"
                  [class.text-gray-700]="mode() !== 'login'"
                  class="flex-1 py-2 px-4 rounded-lg font-medium transition-all">
                  Login
                </button>
                <button
                  (click)="toggleMode('register')"
                  [class.bg-primary-500]="mode() === 'register'"
                  [class.text-gray-900]="mode() === 'register'"
                  [class.border-2]="mode() !== 'register'"
                  [class.border-gray-700]="mode() !== 'register'"
                  [class.text-gray-700]="mode() !== 'register'"
                  class="flex-1 py-2 px-4 rounded-lg font-medium transition-all">
                  Register
                </button>
              </div>

              <form [ngSwitch]="mode()" class="space-y-6">
                <!-- LOGIN MODE -->
                <ng-container *ngSwitchCase="'login'">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-3">Email</label>
                    <input
                      type="email"
                      [(ngModel)]="loginEmail"
                      name="loginEmail"
                      placeholder="Your email"
                      class="w-full px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-3">Password</label>
                    <input
                      type="password"
                      [(ngModel)]="loginPassword"
                      name="loginPassword"
                      placeholder="Your password"
                      class="w-full px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
                  </div>

                  <button
                    type="button"
                    (click)="onLogin()"
                    [disabled]="isLoading()"
                    class="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-gray-400 text-gray-900 font-semibold py-3 px-6 rounded-full transition-colors flex items-center justify-center gap-2 mt-8">
                    <span *ngIf="!isLoading()">Continue</span>
                    <span *ngIf="isLoading()">Loading...</span>
                    <span *ngIf="!isLoading()">→</span>
                  </button>

                  <p class="text-xs text-center text-gray-600 mt-4">
                    Demo credentials: demo@test.com / password123
                  </p>
                </ng-container>

                <!-- REGISTER MODE -->
                <ng-container *ngSwitchCase="'register'">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-3">Full Name</label>
                    <input
                      type="text"
                      [(ngModel)]="registerFullName"
                      name="registerFullName"
                      placeholder="Your full name"
                      class="w-full px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-3">Email</label>
                    <input
                      type="email"
                      [(ngModel)]="registerEmail"
                      name="registerEmail"
                      placeholder="Your email"
                      class="w-full px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-3">Password</label>
                    <input
                      type="password"
                      [(ngModel)]="registerPassword"
                      name="registerPassword"
                      placeholder="At least 6 characters"
                      class="w-full px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
                  </div>

                  <button
                    type="button"
                    (click)="onRegister()"
                    [disabled]="isLoading()"
                    class="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-gray-400 text-gray-900 font-semibold py-3 px-6 rounded-full transition-colors flex items-center justify-center gap-2 mt-8">
                    <span *ngIf="!isLoading()">Create Account</span>
                    <span *ngIf="isLoading()">Creating...</span>
                    <span *ngIf="!isLoading()">→</span>
                  </button>
                </ng-container>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class LoginComponent {
  mode = signal<'login' | 'register'>('login');
  isLoading = signal(false);
  message = signal('');
  messageType = signal(true); // true = success, false = error

  // Login
  loginEmail = signal('');
  loginPassword = signal('');

  // Register
  registerFullName = signal('');
  registerEmail = signal('');
  registerPassword = signal('');

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    // Initialize demo account if doesn't exist
    this.initializeDemoAccount();
  }

  private initializeDemoAccount(): void {
    const result = this.authService.register('demo@test.com', 'password123', 'Demo User');
    // Ignore if already exists
  }

  toggleMode(newMode: 'login' | 'register'): void {
    this.mode.set(newMode);
    this.message.set('');
    this.clearForm();
  }

  onLogin(): void {
    if (!this.loginEmail() || !this.loginPassword()) {
      this.setMessage('Please fill in all fields', false);
      return;
    }

    this.isLoading.set(true);
    setTimeout(() => {
      const result = this.authService.login(this.loginEmail(), this.loginPassword());

      if (result.success) {
        this.setMessage('Login successful! Redirecting...', true);
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 500);
      } else {
        this.setMessage(result.message, false);
      }

      this.isLoading.set(false);
    }, 500);
  }

  onRegister(): void {
    if (!this.registerFullName() || !this.registerEmail() || !this.registerPassword()) {
      this.setMessage('Please fill in all fields', false);
      return;
    }

    this.isLoading.set(true);
    setTimeout(() => {
      const result = this.authService.register(
        this.registerEmail(),
        this.registerPassword(),
        this.registerFullName()
      );

      if (result.success) {
        this.setMessage('Account created! Please login.', true);
        setTimeout(() => {
          this.mode.set('login');
          this.registerEmail.set('');
          this.registerPassword.set('');
          this.registerFullName.set('');
          this.clearForm();
        }, 500);
      } else {
        this.setMessage(result.message, false);
      }

      this.isLoading.set(false);
    }, 500);
  }

  private setMessage(msg: string, isSuccess: boolean): void {
    this.message.set(msg);
    this.messageType.set(isSuccess);
  }

  private clearForm(): void {
    this.loginEmail.set('');
    this.loginPassword.set('');
  }
}
