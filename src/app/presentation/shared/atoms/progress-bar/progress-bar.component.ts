import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * ProgressBar - Atom
 * 
 * Displays a progress bar showing percentage completion
 * 
 * Properties:
 * - percentage: 0-100 progress value
 * - label: Optional label to display above the bar
 * 
 * No business logic, no domain dependencies
 */
@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (label) {
      <div class="label">{{ label }}</div>
    }
    <div class="progress-container">
      <div class="progress-bar" [style.width.%]="percentage">
        <span class="percentage-text">{{ percentage }}%</span>
      </div>
    </div>
  `,
  styles: [`
    .label {
      font-size: 0.875rem;
      font-weight: 500;
      color: #4b5563;
      margin-bottom: 0.5rem;
    }

    .progress-container {
      width: 100%;
      height: 1.5rem;
      background-color: #e5e7eb;
      border-radius: 0.25rem;
      overflow: hidden;
      position: relative;
    }

    .progress-bar {
      height: 100%;
      background: linear-gradient(90deg, #3b82f6, #2563eb);
      transition: width 0.3s ease-in-out;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 2rem;
    }

    .percentage-text {
      color: white;
      font-size: 0.75rem;
      font-weight: 600;
    }
  `]
})
export class ProgressBarComponent {
  @Input() percentage: number = 0;
  @Input() label?: string;
}
