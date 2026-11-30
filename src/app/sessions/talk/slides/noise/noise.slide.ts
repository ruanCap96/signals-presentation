import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { CodeBlock, lines } from '../../../../shared/code-block';
import { Definition } from '../../../../shared/definition';
import { steps } from '../../../../shared/steps';

/** Deliberately hand-synced state: the same bug the audience has debugged before. */
class TangledOrder {
  pizzas = 4;
  guests = 10;
  slices = 8;
  perGuest = (this.slices * this.pizzas) / this.guests;
  enough = true;

  addPizza(): void {
    this.pizzas++;
    this.perGuest = (this.slices * this.pizzas) / this.guests;
    this.enough = this.perGuest >= 3;
  }

  addGuest(): void {
    this.guests++;
    this.perGuest = (this.slices * this.pizzas) / this.guests;
  }
}

const BEFORE = `pizzas = 4;
guests = 10;
slices = 8;    // per pizza
perGuest = this.slices * this.pizzas / this.guests;
enough = true;

addPizza() {
  this.pizzas++;
  this.perGuest = this.slices * this.pizzas / this.guests;
  this.enough = this.perGuest >= 3;
}

addGuest() {
  this.guests++;
  this.perGuest = this.slices * this.pizzas / this.guests;
}`;

const BUG_REVEALED = BEFORE.replace(
  /(addGuest\(\) \{[\s\S]*?)\n\}$/,
  '$1\n  // ❌ forgot: this.enough = this.perGuest >= 3;\n}',
);

@Component({
  selector: 'app-noise-slide',
  imports: [CodeBlock, Definition],
  templateUrl: './noise.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class NoiseSlide {
  readonly steps = steps(['addPizza()', 'addGuest()', "What's wrong?"]);
  private readonly order = new TangledOrder();
  /** Plain fields are invisible to Angular; this snapshot is what the "UI" last rendered. */
  readonly view = signal(this.snapshot());
  readonly code = computed(() => (this.steps.current() < 3 ? BEFORE : BUG_REVEALED));
  /** Per step: how many lines are visible and which ones the audience should look at. */
  private readonly guide = [
    { shown: 5, focus: lines(1, 5), dimOthers: true },
    { shown: 11, focus: lines(7, 11), dimOthers: true },
    { shown: 16, focus: lines(13, 16), dimOthers: true },
    // The whole picture: addPizza() updates enough (line 10), addGuest() doesn't (line 16).
    { shown: null, focus: [10, 16], dimOthers: false },
  ];
  readonly guided = computed(() => this.guide[this.steps.current()]);

  addPizza(): void {
    this.order.addPizza();
    this.view.set(this.snapshot());
  }

  addGuest(): void {
    this.order.addGuest();
    this.view.set(this.snapshot());
  }

  private snapshot() {
    const { pizzas, guests, slices, perGuest, enough } = this.order;
    return {
      pizzas,
      guests,
      slices,
      perGuest: perGuest.toFixed(1),
      enough,
      stale: enough !== perGuest >= 3,
    };
  }
}
