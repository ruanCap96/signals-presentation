import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CodeBlock } from '../../../../shared/code-block';

@Component({
  selector: 'app-source-slide',
  imports: [CodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
  templateUrl: './source.slide.html',
})
export class SourceSlide {
  readonly sourceUrl =
    'https://github.com/angular/angular/blob/main/packages/core/primitives/signals/src/graph.ts';
  readonly snippets = [
    {
      name: 'A read',
      description: 'The current consumer records the producer it just read.',
      code: 'producerAccessed(node);',
    },
    {
      name: 'A write',
      description: 'An unequal value advances its version and notifies live consumers.',
      code: `if (!node.equal(node.value, newValue)) {
  node.value = newValue;
  signalValueChanged(node);
}`,
    },
    {
      name: 'A computed read',
      description: 'Angular validates dependency versions before deciding to recompute.',
      code: 'consumerPollProducersForChange(node);',
    },
  ] as const;
}
