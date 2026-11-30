import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { CodeBlock, lines } from '../../../../shared/code-block';
import { Definition } from '../../../../shared/definition';
import { steps } from '../../../../shared/steps';
import { PizzaBox } from './pizza-box';

@Component({
  selector: 'app-modern-slide',
  imports: [CodeBlock, Definition, PizzaBox],
  templateUrl: './modern.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class ModernSlide {
  readonly steps = steps(['model()', 'The parent', 'Also signals']);
  private readonly guide = [
    { shown: 2, focus: lines(1, 2) },
    { shown: 5, focus: lines(4, 5) },
    { shown: null, focus: [] as number[] },
    { shown: null, focus: [] as number[] },
  ];
  readonly guided = computed(() => this.guide[this.steps.current()]);
  readonly guests = signal(10);
  readonly pizzas = signal(4);

  readonly child = `// read-only, set by the parent
guests = input.required<number>();

// writable, and synced back to the parent (4 = default)
pizzas = model(4);

perGuest = computed(() => this.pizzas() * 8 / this.guests());`;

  readonly parent = `<app-pizza-box [guests]="guests()" [(pizzas)]="pizzas" />`;
}
