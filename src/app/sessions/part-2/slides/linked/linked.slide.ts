import { ChangeDetectionStrategy, Component, linkedSignal, signal } from '@angular/core';

import { CodeBlock } from '../../../../shared/code-block';

@Component({
  selector: 'app-linked-slide',
  imports: [CodeBlock],
  templateUrl: './linked.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class LinkedSlide {
  readonly options = signal(['Morning', 'Afternoon']);
  readonly selected = linkedSignal(() => this.options()[0]);
  readonly code = `options = signal(['Morning', 'Afternoon']);
selected = linkedSignal(() => this.options()[0]);

// A manual choice, until the source changes:
this.selected.set('Afternoon');
this.options.set(['Evening', 'Weekend']);`;

  replaceOptions(): void {
    this.options.set(['Evening', 'Weekend']);
  }
}
