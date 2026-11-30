import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PLAYGROUND_WORKER } from './code-playground';
import { Lab } from './lab';
import { labExamples } from './lab-examples';

describe('Lab', () => {
  it('switches examples and loads their code into the playground', async () => {
    await TestBed.configureTestingModule({
      imports: [Lab],
      providers: [provideRouter([]), { provide: PLAYGROUND_WORKER, useValue: () => undefined }],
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

  it('reveals challenge hints and solutions only on request', async () => {
    await TestBed.configureTestingModule({
      imports: [Lab],
      providers: [provideRouter([]), { provide: PLAYGROUND_WORKER, useValue: () => undefined }],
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
    el.querySelector<HTMLButtonElement>('[data-testid="toggle-hint"]')!.click();
    el.querySelector<HTMLButtonElement>('[data-testid="toggle-solution"]')!.click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="hint"]')?.textContent).toContain('activeConsumer');
    expect(el.querySelector('[data-testid="solution"]')?.textContent).toContain(
      'for (const consumer of consumers)',
    );
    fixture.destroy();
  });

  it('opens the example named in the query parameter', async () => {
    await TestBed.configureTestingModule({
      imports: [Lab],
      providers: [provideRouter([]), { provide: PLAYGROUND_WORKER, useValue: () => undefined }],
    }).compileComponents();
    const fixture = TestBed.createComponent(Lab);
    fixture.componentRef.setInput('example', 'pizza-2');
    fixture.detectChanges();
    const pizza2 = labExamples.find((example) => example.id === 'pizza-2')!;
    expect(fixture.nativeElement.querySelector('textarea')!.value).toBe(pizza2.code);
  });
});
