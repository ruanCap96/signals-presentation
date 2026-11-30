import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

/** A tiny child component: one signal input and one two-way model. */
@Component({
  selector: 'app-pizza-box',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <small>child · &lt;app-pizza-box&gt;</small>
    <strong data-testid="child-per-guest">{{ perGuest() }} slices each</strong>
    <button type="button" data-testid="child-add-pizza" (click)="pizzas.update((n) => n + 1)">
      + pizza (from the child)
    </button>
  `,
  host: { class: 'pizza-box' },
})
export class PizzaBox {
  readonly guests = input.required<number>();
  readonly pizzas = model(4);
  protected readonly perGuest = computed(() => ((this.pizzas() * 8) / this.guests()).toFixed(1));
}
