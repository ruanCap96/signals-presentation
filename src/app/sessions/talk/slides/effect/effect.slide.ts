import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';

import { CodeBlock, DIM_ALL, lines } from '../../../../shared/code-block';
import { Definition } from '../../../../shared/definition';
import { steps } from '../../../../shared/steps';

@Component({
  selector: 'app-talk-effect-slide',
  imports: [CodeBlock, Definition],
  templateUrl: './effect.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class TalkEffectSlide {
  readonly steps = steps(['When not to use it', 'Derive it instead', 'Where it fits']);
  private readonly guide = [
    { effect: lines(4, 6), mistake: [] as readonly number[] },
    { effect: DIM_ALL, mistake: lines(1, 2) },
    { effect: DIM_ALL, mistake: lines(4, 5) },
    { effect: lines(4, 6), mistake: DIM_ALL },
  ];
  readonly guided = computed(() => this.guide[this.steps.current()]);
  readonly pizzas = signal(4);
  /** Stands in for an external system (a pizzeria API, localStorage, analytics…). */
  readonly sent: string[] = [];

  readonly code = `pizzas = signal(4);

constructor() {
  effect(() => {
    pizzeria.send({ pizzas: this.pizzas() });
  });
}`;

  readonly fits = [
    'Logging and analytics',
    'localStorage, session storage, cookies',
    'Custom DOM behaviour the template can’t express',
    'Canvas, charts, third-party UI libraries',
  ] as const;

  readonly antiPattern = `// ❌ copying state into another signal
effect(() => this.slices.set(this.pizzas() * 8));

// ✅ derive it
slices = computed(() => this.pizzas() * 8);`;

  constructor() {
    effect(() => {
      this.sent.push(`📡 sent: ${this.pizzas()} pizzas`);
    });
  }

  addPizza(): void {
    this.pizzas.update((n) => n + 1);
  }

  addThree(): void {
    this.pizzas.update((n) => n + 1);
    this.pizzas.update((n) => n + 1);
    this.pizzas.update((n) => n + 1);
  }
}
