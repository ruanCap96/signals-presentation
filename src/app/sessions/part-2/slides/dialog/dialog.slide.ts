import { ChangeDetectionStrategy, Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { computed } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BehaviorSubject, map } from 'rxjs';

import { CodeBlock } from '../../../../shared/code-block';

const CODE = `// FormGroup with a required name control
formInvalid = toSignal(
  this.form.statusChanges.pipe(map(s => s !== 'VALID')),
  { initialValue: this.form.invalid },
);

// Stand-in for a store's saving selector
private saving$ = new BehaviorSubject(false);
isLoading = toSignal(
  this.saving$, { requireSync: true },
);

isDisabledSubmitButton = computed(
  () => this.formInvalid() || this.isLoading(),
);`;

@Component({
  selector: 'app-dialog-slide',
  imports: [CodeBlock, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
  templateUrl: './dialog.slide.html',
})
export class DialogSlide {
  readonly code = CODE;
  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });
  private readonly saving$ = new BehaviorSubject(false);
  readonly formInvalid = toSignal(this.form.statusChanges.pipe(map((s) => s !== 'VALID')), {
    initialValue: this.form.invalid,
  });
  readonly isLoading = toSignal(this.saving$, { requireSync: true });
  readonly isDisabledSubmitButton = computed(() => this.formInvalid() || this.isLoading());

  toggleSaving(): void {
    this.saving$.next(!this.isLoading());
  }
}
