import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CodePlayground } from '../../../../lab/code-playground';
import { labExamples } from '../../../../lab/lab-examples';

const FIRST_STEP = labExamples.find((example) => example.id === 'pizza-1')!;

@Component({
  selector: 'app-workshop-slide',
  imports: [CodePlayground, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
  templateUrl: './workshop.slide.html',
})
export class WorkshopSlide {
  readonly step = FIRST_STEP;
}
