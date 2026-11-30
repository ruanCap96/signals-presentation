import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';

import { SessionShell } from '../../shell/session-shell';
import { totalMinutes } from '../../shell/session';
import { part2 } from './part-2.session';
import { EffectSlide } from './slides/effect/effect.slide';
import { ResourceSlide } from './slides/resource/resource.slide';

describe('Part 2 session (draft)', () => {
  let fixture: ComponentFixture<SessionShell>;
  let el: HTMLElement;

  const q = (id: string) => el.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
  const text = (id: string) => q(id).textContent?.trim();

  async function render() {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function click(id: string) {
    q(id).click();
    await render();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SessionShell],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(SessionShell);
    fixture.componentRef.setInput('session', part2);
    el = fixture.nativeElement;
    fixture.componentInstance.goTo(part2.slides.findIndex((s) => s.id === 'subjects'));
    await render();
  });

  it('has unique slide ids', () => {
    expect(new Set(part2.slides.map((s) => s.id)).size).toBe(part2.slides.length);
  });

  it('fits a 50-minute follow-up with the deep dive', () => {
    expect(totalMinutes(part2)).toBe(50);
  });

  it('runs effect cleanup before rerunning and when leaving the slide', async () => {
    fixture.componentInstance.goTo(part2.slides.findIndex((s) => s.id === 'effect'));
    await render();
    const effect = fixture.debugElement.query(By.directive(EffectSlide))
      .componentInstance as EffectSlide;
    expect(text('effect-log')).toBe('Observe 0');
    await click('effect-add');
    expect(text('effect-log')).toBe('Observe 0\nClean up 0\nObserve 1');
    fixture.componentInstance.goTo(0);
    await render();
    expect(effect.events.at(-1)).toBe('Clean up 1');
  });

  async function open(id: string) {
    fixture.componentInstance.goTo(part2.slides.findIndex((s) => s.id === id));
    await render();
  }

  it('shows a conceptual signal node whose value and version advance together', async () => {
    await open('node');
    expect(text('node-value')).toBe('0');
    expect(text('node-version')).toBe('0');
    await click('node-increment');
    expect(text('node-value')).toBe('1');
    expect(text('node-version')).toBe('1');
    await click('node-same');
    expect(text('node-value')).toBe('1');
    expect(text('node-version')).toBe('1');
    expect(el.textContent).toContain('not a public API');
  });

  it('switches the runnable build stages and resets them on leaving', async () => {
    await open('build');
    const source = () => el.querySelector('textarea')!.value;
    expect(source()).toContain('function miniSignal');
    expect(source()).not.toContain('activeConsumer');
    await click('next-step');
    expect(source()).toContain('activeConsumer');
    await click('next-step');
    expect(source()).toContain('function miniComputed');
    await open('node');
    await open('build');
    expect(source()).not.toContain('activeConsumer');
  });

  it('labels upstream source separately from the installed implementation', async () => {
    await open('source');
    const link = el.querySelector<HTMLAnchorElement>('.source-link')!;
    expect(link.href).toContain('/blob/main/packages/core/primitives/signals/src/graph.ts');
    expect(el.textContent).toContain('can differ from this demo');
    expect(el.textContent).toContain('producerAccessed(node)');
    expect(el.textContent).toContain('consumerPollProducersForChange(node)');
  });

  it('shows push invalidation and pull recomputation as separate actions', async () => {
    await open('push-pull');
    expect(text('total-runs')).toBe('0');
    await click('read-total');
    expect(text('total')).toBe('20');
    expect(text('total-runs')).toBe('1');
    await click('read-total');
    expect(text('total-runs')).toBe('1');
    await click('change-price');
    expect(text('price')).toBe('11');
    expect(text('total')).toBe('20');
    expect(text('total-runs')).toBe('1');
    await click('change-price');
    await click('read-total');
    expect(text('total')).toBe('24');
    expect(text('total-runs')).toBe('2');
  });

  it('resets a writable selection when its source changes', async () => {
    fixture.componentInstance.goTo(part2.slides.findIndex((s) => s.id === 'linked'));
    await render();
    await click('choose-Afternoon');
    expect(text('linked-selection')).toBe('Afternoon');
    await click('replace-options');
    expect(text('linked-selection')).toBe('Evening');
    await click('choose-Weekend');
    expect(text('linked-selection')).toBe('Weekend');
  });

  it('loads the latest params, surfaces resource errors and recovers', async () => {
    fixture.componentInstance.goTo(part2.slides.findIndex((s) => s.id === 'resource'));
    fixture.detectChanges();
    expect(q('resource-loading')).not.toBeNull();
    const resource = fixture.debugElement.query(By.directive(ResourceSlide))
      .componentInstance as ResourceSlide;
    resource.sessionId.set(2);
    await render();
    expect(text('resource-value')).toBe('Signals under the hood');
    await click('resource-fail');
    expect(text('resource-error')).toContain('Demo session is unavailable');
    expect(q('resource-value')).toBeNull();
    await click('resource-one');
    expect(text('resource-value')).toBe('Signals foundations');
  });

  it('combines form status and an Observable saving flag through toSignal', async () => {
    fixture.componentInstance.goTo(part2.slides.findIndex((s) => s.id === 'dialog'));
    await render();
    const submit = () => q('dialog-submit') as HTMLButtonElement;
    expect(submit().disabled).toBe(true);
    const name = q('dialog-name') as HTMLInputElement;
    name.value = 'Sam';
    name.dispatchEvent(new Event('input'));
    await render();
    expect(submit().disabled).toBe(false);
    await click('dialog-saving');
    expect(submit().disabled).toBe(true);
    await click('dialog-saving');
    expect(submit().disabled).toBe(false);
  });

  it('previews the next signal topics', async () => {
    fixture.componentInstance.goTo(part2.slides.findIndex((s) => s.id === 'next-topics'));
    await render();
    expect(el.textContent).toContain('effect');
    expect(el.textContent).toContain('linkedSignal');
    expect(el.textContent).toContain('httpResource');
    expect(el.textContent).toContain('toSignal');
  });

  it('shows what late subscribers receive', async () => {
    await click('next');
    await click('next');
    await click('subscribe');
    expect(text('subject-log')).toBe('—');
    expect(text('behavior-log')).toBe('2');
    await click('next');
    expect(text('subject-log')).toBe('3');
    expect(text('behavior-log')).toBe('2, 3');
  });

  it('drops late subscribers on reset', async () => {
    await click('subscribe');
    await click('reset');
    expect((q('subscribe') as HTMLButtonElement).disabled).toBe(false);
    await click('next');
    expect(text('subject-log')).toBe('—');
    expect(text('behavior-log')).toBe('—');
  });

  for (const [invalid, saving] of [
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ]) {
    it(`agrees on disabled for invalid=${invalid} saving=${saving}`, async () => {
      fixture.componentInstance.goTo(part2.slides.findIndex((s) => s.id === 'derived-vs'));
      await render();
      for (const [id, checked] of [
        ['invalid', invalid],
        ['saving', saving],
      ] as const) {
        const box = q(id) as HTMLInputElement;
        box.checked = checked;
        box.dispatchEvent(new Event('change'));
        await render();
      }
      const expected = invalid || saving;
      expect((q('save-rx') as HTMLButtonElement).disabled).toBe(expected);
      expect((q('save-signal') as HTMLButtonElement).disabled).toBe(expected);
    });
  }
});
