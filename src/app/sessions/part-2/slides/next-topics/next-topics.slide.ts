import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CodeBlock } from '../../../../shared/code-block';

@Component({
  selector: 'app-next-topics-slide',
  imports: [CodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
  templateUrl: './next-topics.slide.html',
})
export class NextTopicsSlide {
  readonly topics = [
    {
      name: 'effect',
      label: 'Synchronize with an external system',
      code: 'effect(() => log(count()));',
    },
    {
      name: 'linkedSignal',
      label: 'Writable state derived from other state',
      code: 'linkedSignal(() => options()[0]);',
    },
    {
      name: 'httpResource',
      label: 'HTTP data with reactive status',
      code: 'httpResource(() => `/api/users/${userId()}`);',
    },
    {
      name: 'toSignal',
      label: 'Bring an Observable value into signal code',
      code: 'const value = toSignal(stream$, { initialValue: 0 });',
    },
  ] as const;
}
