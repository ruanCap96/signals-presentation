import { ChangeDetectionStrategy, Component, effect, signal } from '@angular/core';

import { CodeBlock } from '../../../../shared/code-block';

@Component({
  selector: 'app-effect-slide',
  imports: [CodeBlock],
  templateUrl: './effect.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class EffectSlide {
  readonly count = signal(0);
  readonly events: string[] = [];
  readonly code = `effect((onCleanup) => {
  const value = count();
  recorder.log('Observe ' + value);
  onCleanup(() => recorder.log('Clean up ' + value));
});`;

  constructor() {
    effect((onCleanup) => {
      const value = this.count();
      this.events.push(`Observe ${value}`);
      onCleanup(() => this.events.push(`Clean up ${value}`));
    });
  }

  increment(): void {
    this.count.update((value) => value + 1);
  }
}
