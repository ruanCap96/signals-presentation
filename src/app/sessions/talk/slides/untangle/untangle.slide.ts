import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { CodeBlock, lines } from '../../../../shared/code-block';
import { Definition } from '../../../../shared/definition';
import { steps } from '../../../../shared/steps';

@Component({
  selector: 'app-untangle-slide',
  imports: [CodeBlock, Definition],
  templateUrl: './untangle.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class UntangleSlide {
  readonly steps = steps(['computed()', 'Writes', 'Show the graph']);
  private readonly guide = [
    { shown: 3, focus: lines(1, 3) },
    { shown: 8, focus: lines(5, 8) },
    { shown: null, focus: lines(10, 11) },
    { shown: null, focus: [] as number[] },
  ];
  readonly guided = computed(() => this.guide[this.steps.current()]);

  readonly pizzas = signal(4);
  readonly guests = signal(10);
  readonly slices = 8;
  readonly perGuest = computed(() => (this.slices * this.pizzas()) / this.guests());
  readonly enough = computed(() => this.perGuest() >= 3);

  readonly code = `pizzas = signal(4);
guests = signal(10);
slices = 8;    // per pizza

perGuest = computed(() =>
  this.slices * this.pizzas() / this.guests()
);
enough = computed(() => this.perGuest() >= 3);

addPizza() { this.pizzas.update(n => n + 1); }
addGuest() { this.guests.update(n => n + 1); }`;

  addPizza(): void {
    this.pizzas.update((n) => n + 1);
  }

  addGuest(): void {
    this.guests.update((n) => n + 1);
  }
}
