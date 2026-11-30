import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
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
  readonly failedAttempts = signal(0);
  readonly example = computed(
    () => this.examples.find((ex) => ex.id === this.exampleId()) ?? this.examples[0],
  );

  choose(event: Event): void {
    if (event.target instanceof HTMLSelectElement) {
      this.exampleId.set(event.target.value);
      this.hintVisible.set(false);
      this.solutionVisible.set(false);
      this.failedAttempts.set(0);
    }
  }

  recordExecution(result: { output: string; error: string | null }): void {
    const example = this.example();
    if (!example.solution || !example.expectedOutput) return;

    if (result.error || result.output !== example.expectedOutput) {
      this.failedAttempts.update((attempts) => attempts + 1);
    } else {
      this.failedAttempts.set(0);
    }
  }

  toggleHint(): void {
    this.hintVisible.update((visible) => !visible);
  }

  toggleSolution(): void {
    this.solutionVisible.update((visible) => !visible);
  }

  @HostListener('document:keydown', ['$event'])
  revealSolutionSecretly(event: KeyboardEvent): void {
    if (
      event.code !== 'KeyS' ||
      !event.altKey ||
      !event.shiftKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }
    event.preventDefault();
    this.toggleSolution();
  }
}
