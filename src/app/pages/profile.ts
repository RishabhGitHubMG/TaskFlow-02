import { Component, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-8 max-w-2xl">
      <div class="bg-card rounded-2xl shadow-card p-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-8">Profile</h1>

        <!-- Success Message -->
        <div *ngIf="successMessage()" class="mb-6 p-4 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
          {{ successMessage() }}
        </div>

        <!-- Error Message -->
        <div *ngIf="errorMessage()" class="mb-6 p-4 bg-red-100 text-red-700 rounded-lg text-sm font-medium">
          {{ errorMessage() }}
        </div>

        <!-- Profile Photo Section -->
        <div class="pb-8 border-b border-light">
          <h3 class="text-sm font-semibold text-gray-900 mb-6">Profile photo</h3>
          <div class="flex items-start gap-6">
            <!-- Photo Preview -->
            <div class="w-32 h-32 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex-shrink-0 shadow-md flex items-center justify-center text-white text-4xl font-bold">
              {{ (currentUser()?.fullName || 'AZ')[0] }}
            </div>

            <!-- Upload Section -->
            <div class="flex-1">
              <button class="px-6 py-2 border-2 border-gray-700 text-gray-700 font-medium rounded-full hover:bg-gray-50 mb-4 flex items-center gap-2">
                <span>+</span>
                <span>Upload photo</span>
              </button>
              <p class="text-xs text-gray-600">
                Supported formats: jpg, gif or png<br>
                Max file size: 500k
              </p>
            </div>
          </div>
        </div>

        <!-- Contact Section -->
        <div class="py-8 border-b border-light">
          <h3 class="text-sm font-semibold text-gray-900 mb-6">Contact</h3>
          <div class="space-y-6">
            <!-- Full Name -->
            <div>
              <label class="text-sm font-medium text-gray-700 block mb-3">Full name*</label>
              <input
                type="text"
                [(ngModel)]="fullName"
                placeholder="Type your name here"
                class="w-full px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
            </div>

            <!-- Email Address -->
            <div class="flex items-center gap-4">
              <div class="flex-1">
                <label class="text-sm font-medium text-gray-700 block mb-3">Email address</label>
                <input
                  type="email"
                  [(ngModel)]="email"
                  placeholder="your@email.com"
                  class="w-full px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
              </div>
              <button
                (click)="showChangeEmailModal = true"
                class="mt-6 px-6 py-2 border-2 border-gray-700 text-gray-700 font-medium rounded-full hover:bg-gray-50">
                Change email address
              </button>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="pt-8 flex gap-3 justify-end">
          <button
            (click)="resetForm()"
            class="px-8 py-3 border-2 border-gray-700 text-gray-700 font-medium rounded-full hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button
            (click)="saveProfile()"
            [disabled]="isSaving()"
            class="px-8 py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-400 text-gray-900 font-semibold rounded-full transition-colors">
            {{ isSaving() ? 'Saving...' : 'Save changes' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Change Email Modal -->
    <div *ngIf="showChangeEmailModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
        <h2 class="text-2xl font-bold text-gray-900 mb-4">Change Email Address</h2>

        <div *ngIf="emailErrorMessage()" class="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
          {{ emailErrorMessage() }}
        </div>

        <form (ngSubmit)="submitChangeEmail()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">New Email</label>
            <input
              type="email"
              [(ngModel)]="newEmail"
              name="newEmail"
              placeholder="new@email.com"
              class="w-full px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Password (to confirm)</label>
            <input
              type="password"
              [(ngModel)]="emailPassword"
              name="emailPassword"
              placeholder="Your password"
              class="w-full px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
          </div>

          <div class="flex gap-3 justify-end pt-4 border-t border-light">
            <button
              type="button"
              (click)="showChangeEmailModal = false"
              class="px-6 py-2 border-2 border-gray-700 text-gray-700 font-medium rounded-full hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="isChangingEmail()"
              class="px-6 py-2 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-400 text-gray-900 font-semibold rounded-full transition-colors">
              {{ isChangingEmail() ? 'Changing...' : 'Change Email' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class ProfileComponent {
  currentUser = signal(this.authService.currentUser());
  fullName = signal('');
  email = signal('');
  
  // Email change
  showChangeEmailModal = false;
  newEmail = signal('');
  emailPassword = signal('');
  
  // UI states
  isSaving = signal(false);
  isChangingEmail = signal(false);
  successMessage = signal('');
  errorMessage = signal('');
  emailErrorMessage = signal('');

  constructor(private authService: AuthService) {
    this.loadProfileData();
  }

  private loadProfileData(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.fullName.set(user.fullName);
      this.email.set(user.email);
    }
  }

  resetForm(): void {
    this.loadProfileData();
    this.clearMessages();
  }

  saveProfile(): void {
    if (!this.fullName().trim()) {
      this.errorMessage.set('Full name cannot be empty');
      return;
    }

    this.isSaving.set(true);
    setTimeout(() => {
      const result = this.authService.updateProfile(this.fullName());

      if (result.success) {
        this.successMessage.set('Profile updated successfully!');
        this.currentUser.set(this.authService.currentUser());
        setTimeout(() => this.successMessage.set(''), 3000);
      } else {
        this.errorMessage.set(result.message);
      }

      this.isSaving.set(false);
    }, 500);
  }

  submitChangeEmail(): void {
    if (!this.newEmail().trim()) {
      this.emailErrorMessage.set('Please enter a new email');
      return;
    }

    if (!this.emailPassword()) {
      this.emailErrorMessage.set('Please enter your password to confirm');
      return;
    }

    this.isChangingEmail.set(true);
    setTimeout(() => {
      const result = this.authService.changeEmail(this.newEmail(), this.emailPassword());

      if (result.success) {
        this.email.set(this.newEmail());
        this.newEmail.set('');
        this.emailPassword.set('');
        this.emailErrorMessage.set('');
        this.showChangeEmailModal = false;
        this.successMessage.set('Email changed successfully!');
        this.currentUser.set(this.authService.currentUser());
        setTimeout(() => this.successMessage.set(''), 3000);
      } else {
        this.emailErrorMessage.set(result.message);
      }

      this.isChangingEmail.set(false);
    }, 500);
  }

  private clearMessages(): void {
    this.successMessage.set('');
    this.errorMessage.set('');
    this.emailErrorMessage.set('');
  }
}
