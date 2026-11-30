import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-questions-slide',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
  templateUrl: './questions.slide.html',
})
export class QuestionsSlide {
  readonly faqs = [
    {
      q: 'Do signals replace RxJS?',
      a: 'No. Signals hold current state; RxJS handles events and streams over time. toSignal() connects them.',
    },
    {
      q: 'Do I have to rewrite my app?',
      a: 'No. Signals and plain fields work side by side. Start with new components or one tangled piece of state.',
    },
    {
      q: 'Can I put signals in a service?',
      a: 'Yes. A signal in a root service is shared state: every component that reads it stays in sync.',
    },
    {
      q: 'Is change detection gone?',
      a: 'No. Signals tell Angular which views to check, so it does less work. It still runs.',
    },
  ] as const;
  readonly open = signal<number | null>(null);

  toggle(index: number): void {
    this.open.update((current) => (current === index ? null : index));
  }
}
