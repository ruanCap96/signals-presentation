import { ChangeDetectionStrategy, Component, computed } from '@angular/core';

import { CodeBlock, DIM_ALL, lines } from '../../../../shared/code-block';
import { Definition } from '../../../../shared/definition';
import { steps } from '../../../../shared/steps';

@Component({
  selector: 'app-before-slide',
  imports: [CodeBlock, Definition],
  templateUrl: './before.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class BeforeSlide {
  readonly steps = steps(['Option 2: RxJS', 'With signals']);

  readonly getter = `@Component({
  template: \`{{ perGuest }}\`,
})
export class PizzaOrder {
  pizzas = 4;
  guests = 10;

  get perGuest() {
    return this.pizzas * 8 / this.guests;
  }
}`;

  readonly rxjs = `pizzas$ = new BehaviorSubject(4);
guests$ = new BehaviorSubject(10);

perGuest$ = combineLatest([
  this.pizzas$,
  this.guests$,
]).pipe(map(([p, g]) => p * 8 / g));

// template
{{ perGuest$ | async }}`;

  readonly signals = `perGuest = computed(() => this.pizzas() * 8 / this.guests());`;

  private readonly guide = [
    { getter: lines(8, 10), rxjs: [] as readonly number[] },
    { getter: DIM_ALL, rxjs: lines(4, 7) },
    { getter: DIM_ALL, rxjs: DIM_ALL },
  ];
  readonly guided = computed(() => this.guide[this.steps.current()]);
}
