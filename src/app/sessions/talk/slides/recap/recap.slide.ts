import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-talk-recap-slide',
  templateUrl: './recap.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class TalkRecapSlide {
  readonly claims = [
    {
      claim: 'After pizzas.set(5), pizzas() returns 5 straight away',
      truth: true,
      why: 'Signal APIs are synchronous. Only effects are scheduled for later.',
    },
    {
      claim: 'computed() runs again on every set()',
      truth: false,
      why: 'Only when it is read and a signal on its list changed.',
    },
    {
      claim: 'order().push(pizza) tells Angular the order changed',
      truth: false,
      why: 'Same array, same value. Use update() with a new array.',
    },
    {
      claim: 'Use effect() to keep one signal in sync with another',
      truth: false,
      why: 'Derive it: computed(), or linkedSignal() if users can edit it.',
    },
  ] as const;
  readonly revealed = signal<readonly number[]>([]);

  reveal(index: number): void {
    this.revealed.update((shown) => (shown.includes(index) ? shown : [...shown, index]));
  }
}
