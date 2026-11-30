import { ChangeDetectionStrategy, Component, computed, linkedSignal, signal } from '@angular/core';

import { CodeBlock, DIM_ALL, lines } from '../../../../shared/code-block';
import { Definition } from '../../../../shared/definition';
import { steps } from '../../../../shared/steps';

const MENU: Record<string, readonly string[]> = {
  Margherita: ['Medium', 'Large', 'Family'],
  Calzone: ['Regular'],
};

@Component({
  selector: 'app-cliffhanger-slide',
  imports: [CodeBlock, Definition],
  templateUrl: './cliffhanger.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class CliffhangerSlide {
  readonly steps = steps(['Try computed()', 'Try signal()', 'linkedSignal()']);
  private readonly guide = [
    { shown: 2, focus: lines(1, 2) },
    { shown: 5, focus: lines(4, 5) },
    { shown: null, focus: lines(7, 8) },
    { shown: null, focus: DIM_ALL },
  ];
  readonly guided = computed(() => this.guide[this.steps.current()]);
  readonly pizzaNames = Object.keys(MENU);

  readonly pizza = signal('Margherita');
  readonly sizes = computed(() => MENU[this.pizza()]);
  /** The naive attempt: writable, but it never hears about a pizza change. */
  readonly naiveSize = signal(this.sizes()[0]);
  readonly size = linkedSignal(() => this.sizes()[0]);

  readonly problem = `pizza = signal('Margherita');
sizes = computed(() => MENU[this.pizza()]);

size = computed(() => this.sizes()[0]);
this.size.set('Family');   // ❌ computed is read-only

size = signal('Medium');
this.pizza.set('Calzone'); // ❌ a Calzone… in Medium?`;

  readonly answer = `size = linkedSignal(() => this.sizes()[0]);

this.size.set('Family');   // ✅ writable
this.pizza.set('Calzone'); // ✅ resets to 'Regular'`;

  choosePizza(name: string): void {
    this.pizza.set(name);
  }

  chooseSize(size: string): void {
    this.naiveSize.set(size);
    this.size.set(size);
  }
}
