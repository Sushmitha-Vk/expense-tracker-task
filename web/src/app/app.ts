import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet],
  template: `
    <div class="container">
      <h1>Build Task</h1>
      <p class="muted">Implement your feature. See the task brief for requirements.</p>
      <router-outlet />
    </div>
  `,
})
export class App {}
