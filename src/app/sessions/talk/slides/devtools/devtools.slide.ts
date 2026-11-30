import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { Definition } from '../../../../shared/definition';
import { steps } from '../../../../shared/steps';

@Component({
  selector: 'app-devtools-slide',
  imports: [Definition],
  templateUrl: './devtools.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class DevtoolsSlide {
  readonly steps = steps(['Select the component', 'Show Signal Graph', 'Change a value']);
  readonly instructions = [
    'Open DevTools → Angular tab (Angular DevTools extension)',
    'Components: select <app-devtools-slide>',
    'Click “Show Signal Graph”',
    'Click + guest here and watch the graph',
  ] as const;

  // Kept deliberately small so the graph has only a handful of nodes.
  readonly pizzas = signal(4);
  readonly guests = signal(10);
  readonly perGuest = computed(() => (this.pizzas() * 8) / this.guests());
  readonly enough = computed(() => this.perGuest() >= 3);
}
