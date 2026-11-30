import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { CodeBlock } from '../../../../shared/code-block';

@Component({
  selector: 'app-part-2-teaser-slide',
  imports: [CodeBlock],
  templateUrl: './part-2-teaser.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class Part2TeaserSlide {
  readonly topics = [
    {
      id: 'debugger',
      title: 'Open the box',
      label: "Step through Angular's own signal source in the debugger.",
      preview: '// breakpoint here, then click a button\nsignalSetFn(node, newValue)',
    },
    {
      id: 'build',
      title: 'Build your own signal',
      label: 'A getter, a tracked read and a lazy computed.',
      preview: 'function miniSignal(initial) {\n  let value = initial;\n  // …',
    },
    {
      id: 'http',
      title: 'HTTP with httpResource',
      label: 'Requests driven by signals, with loading and error states.',
      preview: 'menu = httpResource(() => `/api/menu/${this.pizzeria()}`);',
    },
    {
      id: 'advanced',
      title: 'effect & linkedSignal, for real',
      label: 'Dynamic dependencies, untracked() reads, cleanup, keeping a previous choice.',
      preview: 'effect(() => {\n  log(`${user()} has ${untracked(counter)}`);\n});',
    },
  ] as const;
  readonly open = signal<string | null>(null);

  toggle(id: string): void {
    this.open.update((current) => (current === id ? null : id));
  }
}
