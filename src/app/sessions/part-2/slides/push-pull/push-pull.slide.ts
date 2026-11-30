import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CodeBlock } from '../../../../shared/code-block';

@Component({
  selector: 'app-push-pull-slide',
  imports: [CodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
  templateUrl: './push-pull.slide.html',
})
export class PushPullSlide {
  readonly code = `const total = computed(() => {
  runs++;
  return price() * quantity();
});`;
  readonly price = signal(10);
  readonly quantity = signal(2);
  private runs = 0;
  private readonly total = computed(() => {
    this.runs++;
    return this.price() * this.quantity();
  });
  readonly displayedTotal = signal<number | null>(null);
  readonly displayedRuns = signal(0);

  changePrice(): void {
    this.price.update((price) => price + 1);
    this.displayedRuns.set(this.runs);
  }

  readTotal(): void {
    this.displayedTotal.set(this.total());
    this.displayedRuns.set(this.runs);
  }
}
