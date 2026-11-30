import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { CodeBlock, lines } from '../../../../shared/code-block';
import { Definition } from '../../../../shared/definition';
import { steps } from '../../../../shared/steps';

type Change = 'pizzas' | 'drinks' | 'guests';

const RERUNS: Record<Change, string> = {
  pizzas: 'only perGuest',
  drinks: 'only drinksPerGuest',
  guests: 'both — guests is on both lists',
};

@Component({
  selector: 'app-how-slide',
  imports: [CodeBlock, Definition],
  templateUrl: './how.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class HowSlide {
  readonly steps = steps(['Two computeds', 'Show the lists']);
  private readonly guide = [
    { shown: 3, focus: lines(1, 3), dimOthers: true },
    { shown: null, focus: lines(5, 10), dimOthers: true },
    { shown: null, focus: [6, 9], dimOthers: false },
  ];
  readonly guided = computed(() => this.guide[this.steps.current()]);

  readonly pizzas = signal(4);
  readonly drinks = signal(12);
  readonly guests = signal(10);
  /** Plain counters, so the demo can show how often each computed actually ran. */
  perGuestRuns = 0;
  drinksRuns = 0;
  readonly perGuest = computed(() => {
    this.perGuestRuns++;
    return ((this.pizzas() * 8) / this.guests()).toFixed(1);
  });
  readonly drinksPerGuest = computed(() => {
    this.drinksRuns++;
    return (this.drinks() / this.guests()).toFixed(1);
  });
  readonly last = signal<Change | null>(null);
  readonly reran = computed(() => {
    const last = this.last();
    return last ? RERUNS[last] : null;
  });

  readonly code = `pizzas = signal(4);
drinks = signal(12);
guests = signal(10);

perGuest = computed(() =>
  this.pizzas() * 8 / this.guests()
);
drinksPerGuest = computed(() =>
  this.drinks() / this.guests()
);`;

  change(what: Change): void {
    this[what].update((n) => n + 1);
    this.last.set(what);
  }
}
