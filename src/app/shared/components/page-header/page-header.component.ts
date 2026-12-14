import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <header class="page-header">
      <h1>{{ title }}</h1>
      <p *ngIf="subtitle">{{ subtitle }}</p>
    </header>
  `,
  styles: [
    `
      .page-header { margin-bottom: 24px; }
      h1 { font-size: 22px; margin: 0 0 4px; }
      p { margin: 0; color: var(--text-secondary); }
    `,
  ],
})
export class PageHeaderComponent {
  @Input({ required: true }) title!: string;
  @Input() subtitle?: string;
}
