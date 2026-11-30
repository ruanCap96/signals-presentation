import { ChangeDetectionStrategy, Component, computed } from '@angular/core';

import { CodePlayground } from '../../../../lab/code-playground';
import {
  COMPUTED_DEMO,
  COMPUTED_MODEL_CODE,
  GETTER_CODE,
  TRACKING_CODE,
} from '../../../../lab/reactivity-examples';
import { steps } from '../../../../shared/steps';

@Component({
  selector: 'app-build-slide',
  imports: [CodePlayground],
  templateUrl: './build.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class BuildSlide {
  readonly steps = steps(['track readers', 'lazy computed']);
  readonly stages = [
    { title: '1. A getter and a setter', code: GETTER_CODE },
    { title: '2. Register reads, notify on writes', code: TRACKING_CODE },
    { title: '3. Cache until invalidated', code: COMPUTED_MODEL_CODE + COMPUTED_DEMO },
  ];
  readonly stage = computed(() => this.stages[this.steps.current()]);
}
