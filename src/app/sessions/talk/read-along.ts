import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import {
  COMPUTED_DEMO,
  COMPUTED_MODEL_CODE,
  GETTER_CODE,
  TRACKING_CODE,
} from '../../lab/reactivity-examples';
import { CodeBlock } from '../../shared/code-block';

@Component({
  selector: 'app-talk-read-along',
  imports: [CodeBlock, RouterLink],
  templateUrl: './read-along.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TalkReadAlong {
  readonly getter = GETTER_CODE;
  readonly tracking = TRACKING_CODE;
  readonly model = COMPUTED_MODEL_CODE;
  readonly demo = COMPUTED_DEMO.trim();

  print(): void {
    window.print();
  }
}
