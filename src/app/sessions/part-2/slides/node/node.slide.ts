import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CodeBlock } from '../../../../shared/code-block';

@Component({
  selector: 'app-node-slide',
  imports: [CodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
  templateUrl: './node.slide.html',
})
export class NodeSlide {
  readonly code = `const count = signal(0);
count();
count.set(1);`;
  readonly count = signal(0);
  readonly version = signal(0);

  increment(): void {
    this.count.update((value) => value + 1);
    this.version.update((version) => version + 1);
  }

  setSame(): void {
    this.count.set(this.count());
  }
}
