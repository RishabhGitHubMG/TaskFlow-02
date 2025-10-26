import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-8">
      <div class="bg-card rounded-2xl shadow-card p-8 max-w-2xl">
        <h1 class="text-3xl font-bold text-gray-900 mb-4">Settings</h1>
        <p class="text-gray-600 mb-6">Configure your application preferences and settings.</p>
        <p class="text-sm text-gray-500">More settings coming soon. Continue building this page by providing more details!</p>
      </div>
    </div>
  `,
  styles: []
})
export class SettingsComponent {}
