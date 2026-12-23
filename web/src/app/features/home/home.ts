import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { environment } from '../../../environments/environment';

/**
 * This Home page exists only to prove the Angular app can reach your NestJS API,
 * and to show the pattern you'll reuse: inject a service, call the API, drive the
 * template with signals, and handle loading / error / data states.
 *
 * Replace this with your real feature (list view, etc.).
 */
@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card">
      <h2>API connection check</h2>
      <p class="muted">Calls <code>{{ path }}</code> on your API.</p>

      <button (click)="check()" [disabled]="loading()">Check connection</button>

      @if (loading()) {
        <p>Loading…</p>
      } @else if (error()) {
        <p style="color: var(--danger)">Could not reach the API: {{ error() }}</p>
        <button class="secondary" (click)="check()">Retry</button>
      } @else if (result()) {
        <p>✅ Connected. API reported count = {{ result()!.count }}.</p>
      }
    </div>
  `,
})
export class Home {
  private readonly api = inject(ApiService);

  readonly path = environment.healthPath;
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly result = signal<{ ok: boolean; count: number } | null>(null);

  check(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.get<{ ok: boolean; count: number }>(this.path).subscribe({
      next: (r) => {
        this.result.set(r);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(e?.message ?? 'Unknown error');
        this.loading.set(false);
      },
    });
  }
}
