import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { PLAYGROUND_WORKER } from './code-playground';
import { Lab } from './lab';
import { labExamples } from './lab-examples';

class TestWorker {
  onmessage?: (event: MessageEvent<{ lines: string[]; error: string | null }>) => void;
  onerror?: (event: ErrorEvent) => void;
  readonly terminate = vi.fn();
  readonly postMessage = vi.fn();
}

describe('Lab', () => {
  let workers: TestWorker[];

  beforeEach(() => {
    workers = [];
  });

  it('switches examples and loads their code into the playground', async () => {
    await TestBed.configureTestingModule({
      imports: [Lab],
      providers: [
        provideRouter([]),
        {
          provide: PLAYGROUND_WORKER,
          useValue: () => {
            const worker = new TestWorker();
            workers.push(worker);
            return worker;
          },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(Lab);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('textarea')!.value).toBe(labExamples[0].code);

    const select = el.querySelector<HTMLSelectElement>('[data-testid="example"]')!;
    select.value = labExamples[1].id;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(el.querySelector('textarea')!.value).toBe(labExamples[1].code);
  });

  it('unlocks solutions after five failed runs and supports the hidden shortcut', async () => {
    await TestBed.configureTestingModule({
      imports: [Lab],
      providers: [
        provideRouter([]),
        {
          provide: PLAYGROUND_WORKER,
          useValue: () => {
            const worker = new TestWorker();
            workers.push(worker);
            return worker;
          },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(Lab);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const select = el.querySelector<HTMLSelectElement>('[data-testid="example"]')!;
    select.value = 'mini-signal';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="hint"]')).toBeNull();
    expect(el.querySelector('[data-testid="solution"]')).toBeNull();

    document.dispatchEvent(
      new KeyboardEvent('keydown', {
        bubbles: true,
        code: 'KeyS',
        altKey: true,
        shiftKey: true,
      }),
    );
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="toggle-solution"]')).toBeNull();
    expect(el.querySelector('[data-testid="solution"]')?.textContent).toContain(
      'for (const consumer of consumers)',
    );
    document.dispatchEvent(
      new KeyboardEvent('keydown', {
        bubbles: true,
        code: 'KeyS',
        altKey: true,
        shiftKey: true,
      }),
    );
    fixture.detectChanges();

    el.querySelector<HTMLButtonElement>('[data-testid="toggle-hint"]')!.click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="hint"]')?.textContent).toContain('activeConsumer');

    const run = (lines: string[]) => {
      el.querySelector<HTMLButtonElement>('[data-testid="run-code"]')!.click();
      workers.at(-1)!.onmessage?.(new MessageEvent('message', { data: { lines, error: null } }));
      fixture.detectChanges();
    };
    run(['Tracked read: 0', 'Reader invalidated']);
    for (let attempt = 0; attempt < 4; attempt++) {
      run(['Not the expected output']);
      expect(el.querySelector('[data-testid="toggle-solution"]')).toBeNull();
    }
    run(['Not the expected output']);
    expect(el.querySelector('[data-testid="toggle-solution"]')).not.toBeNull();

    el.querySelector<HTMLButtonElement>('[data-testid="toggle-solution"]')!.click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="solution"]')?.textContent).toContain(
      'for (const consumer of consumers)',
    );
    fixture.destroy();
  });

  it('opens the example named in the query parameter', async () => {
    await TestBed.configureTestingModule({
      imports: [Lab],
      providers: [
        provideRouter([]),
        {
          provide: PLAYGROUND_WORKER,
          useValue: () => {
            const worker = new TestWorker();
            workers.push(worker);
            return worker;
          },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(Lab);
    fixture.componentRef.setInput('example', 'pizza-2');
    fixture.detectChanges();
    const pizza2 = labExamples.find((example) => example.id === 'pizza-2')!;
    expect(fixture.nativeElement.querySelector('textarea')!.value).toBe(pizza2.code);
  });
});
