import { ChangeDetectionStrategy, Component, resource, signal } from '@angular/core';

import { CodeBlock } from '../../../../shared/code-block';

function loadSession(id: number, abortSignal: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (id === 3) reject(new Error('Demo session is unavailable. Select another session.'));
      else resolve(id === 1 ? 'Signals foundations' : 'Signals under the hood');
    }, 400);
    abortSignal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new Error('Demo request cancelled.'));
      },
      { once: true },
    );
  });
}

@Component({
  selector: 'app-resource-slide',
  imports: [CodeBlock],
  templateUrl: './resource.slide.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slide-body' },
})
export class ResourceSlide {
  readonly sessionId = signal(1);
  readonly session = resource({
    params: () => this.sessionId(),
    loader: ({ params, abortSignal }) => loadSession(params, abortSignal),
  });
  readonly code = `session = resource({
  params: () => this.sessionId(),
  loader: ({ params, abortSignal }) =>
    loadSession(params, abortSignal),
});

// value(), isLoading(), error(), status()
// loadSession here is a cancellable offline demo.
// For HTTP, explore httpResource from @angular/common/http.`;
}
