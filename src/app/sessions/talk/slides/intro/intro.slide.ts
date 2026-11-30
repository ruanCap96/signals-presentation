import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-talk-intro-slide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
  templateUrl: './intro.slide.html',
})
export class TalkIntroSlide {
  readonly tuned = signal(false);
}
