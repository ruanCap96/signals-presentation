import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { sessionLinks } from '../shell/session';
import { CodePlayground } from './code-playground';
import { labExamples } from './lab-examples';

@Component({
  selector: 'app-lab',
  imports: [CodePlayground, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'page' },
  templateUrl: './lab.html',
})
export class Lab {
  readonly links = sessionLinks;
  readonly examples = labExamples;
  /** Bound from the `?example=` query parameter, e.g. /lab?example=pizza-1. */
  readonly initialExample = input<string | undefined>(undefined, { alias: 'example' });
  private readonly exampleId = linkedSignal(() => this.initialExample() ?? labExamples[0].id);
  readonly hintVisible = signal(false);
  readonly solutionVisible = signal(false);
  readonly example = computed(
    () => this.examples.find((ex) => ex.id === this.exampleId()) ?? this.examples[0],
  );

  choose(event: Event): void {
    if (event.target instanceof HTMLSelectElement) {
      this.exampleId.set(event.target.value);
      this.hintVisible.set(false);
      this.solutionVisible.set(false);
    }
  }

  toggleHint(): void {
    this.hintVisible.update((visible) => !visible);
  }

  toggleSolution(): void {
    this.solutionVisible.update((visible) => !visible);
  }
}
