import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SessionShell } from '../../shell/session-shell';
import { totalMinutes } from '../../shell/session';
import { talk } from './talk.session';

describe('Microsoft Night talk', () => {
  let fixture: ComponentFixture<SessionShell>;
  let shell: SessionShell;
  let el: HTMLElement;

  const q = (id: string) => el.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
  const text = (id: string) => q(id).textContent?.trim();

  async function render() {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function open(id: string) {
    shell.goTo(talk.slides.findIndex((slide) => slide.id === id));
    await render();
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
    fixture.componentRef.setInput('session', talk);
    shell = fixture.componentInstance;
    el = fixture.nativeElement;
    await render();
  });

  it('is timed to one hour and has unique slide ids', () => {
    expect(totalMinutes(talk)).toBe(60);
    expect(new Set(talk.slides.map((slide) => slide.id)).size).toBe(talk.slides.length);
  });

  it('tunes the title in from noise', async () => {
    await open('intro');
    expect(text('intro-title')).not.toContain('Angular Signals');
    await click('tune-in');
    expect(text('intro-title')).toBe('Angular Signals');
  });

  it('recalculates only the computeds that read the changed signal', async () => {
    await open('how');
    expect(text('how-runs')).toBe('ran 1×');
    expect(text('how-drinks-runs')).toBe('ran 1×');
    await click('how-pizza');
    expect(text('how-runs')).toBe('ran 2×');
    expect(text('how-drinks-runs')).toBe('ran 1×');
    await click('how-drink');
    expect(text('how-runs')).toBe('ran 2×');
    expect(text('how-drinks-runs')).toBe('ran 2×');
    await click('how-guest');
    expect(text('how-runs')).toBe('ran 3×');
    expect(text('how-drinks-runs')).toBe('ran 3×');
    expect(text('how-verdict')).toContain('both');
  });

  it('passes guests down through input() and pizzas back up through model()', async () => {
    await open('modern');
    await click('parent-add-guest');
    expect(text('child-per-guest')).toBe('2.9 slices each');
    await click('child-add-pizza');
    expect(text('parent-pizzas')).toBe('5');
    expect(text('child-per-guest')).toBe('3.6 slices each');
  });

  it('reveals recap claims on click', async () => {
    await open('recap');
    expect(q('verdict-1')).toBeNull();
    await click('claim-1');
    expect(text('verdict-1')).toBe('❌ False');
  });

  it('reveals and focuses code one block at a time', async () => {
    await open('noise');
    const line = (n: number) => el.querySelectorAll<HTMLElement>('figure .line')[n - 1];
    expect(line(1).classList).toContain('focus');
    expect(line(7).classList).toContain('later');
    await click('next-step');
    expect(line(1).classList).toContain('dim');
    expect(line(7).classList).toContain('focus');
    expect(line(14).classList).toContain('later');
    await click('next-step');
    await click('next-step');
    expect(el.querySelectorAll('figure .line.dim').length).toBe(0);
    expect(line(10).classList).toContain('focus');
    expect(line(16).textContent).toContain('forgot');
  });

  it('steps back before leaving a slide', async () => {
    await open('noise');
    await click('next-step');
    shell.back();
    await render();
    expect(shell.slideIndex()).toBe(talk.slides.findIndex((slide) => slide.id === 'noise'));
    expect(el.querySelectorAll<HTMLElement>('figure .line')[0].classList).toContain('focus');
    shell.back();
    await render();
    expect(shell.slideIndex()).toBe(0);
  });

  it('steps back through live-editor code, removing the revealed snippet', async () => {
    await open('what');
    const source = () => el.querySelector<HTMLTextAreaElement>('[data-testid="live-code"]')!.value;
    const start = source();
    await click('next-step');
    expect(source()).toContain('rename');
    shell.back();
    await render();
    expect(source()).toBe(start);
  });

  it('compares the getter and RxJS approaches before signals', async () => {
    await open('before');
    expect(q('before-rxjs').closest('.step')!.classList).toContain('step-hidden');
    await click('next-step');
    await click('next-step');
    expect(q('before-signals').classList).not.toContain('step-hidden');
    expect(q('before-signals').textContent).toContain('computed');
  });

  it('walks through the DevTools signal graph instructions one at a time', async () => {
    await open('devtools');
    expect(q('devtools-step-0').classList).toContain('current');
    await click('next-step');
    expect(q('devtools-step-0').classList).toContain('done');
    expect(q('devtools-step-1').classList).toContain('current');
    await click('devtools-guest');
    expect(text('devtools-guests')).toBe('11');
  });

  it('ends the effect slide with where effects fit', async () => {
    await open('effect');
    expect(q('effect-fits').classList).toContain('step-hidden');
    await click('next-step');
    await click('next-step');
    await click('next-step');
    expect(q('effect-fits').classList).not.toContain('step-hidden');
    expect(text('effect-fits')).toContain('localStorage');
  });

  it('removes build-up controls when moving from a stepped slide to a plain slide', async () => {
    await open('how');
    expect(q('next-step')).not.toBeNull();
    await open('recap');
    expect(q('next-step')).toBeNull();
  });

  it('opens Part 2 previews and FAQ answers on demand', async () => {
    await open('part-2');
    expect(q('preview-http')).toBeNull();
    await click('teaser-http');
    expect(text('preview-http')).toContain('httpResource');
    await open('questions');
    await click('faq-0');
    expect(text('faq-answer-0')).toContain('RxJS');
  });

  it('shows hand-synced state going stale, then the signal version staying correct', async () => {
    await open('noise');
    await click('noise-add-guest');
    expect(text('noise-per-guest')).toBe('2.9');
    expect(text('noise-enough')).toBe('✅ yes');
    await click('next-step');
    await click('next-step');
    await click('next-step');
    expect(text('noise-verdict')).toContain('Stale!');
    expect(el.querySelector('figure')!.textContent).toContain('forgot: this.enough');

    await open('untangle');
    await click('untangle-add-guest');
    expect(text('untangle-per-guest')).toBe('2.9');
    expect(text('untangle-enough')).toBe('❌ no');
    await click('untangle-add-pizza');
    expect(text('untangle-enough')).toBe('✅ yes');
  });

  it('contrasts a stale plain signal with a linkedSignal that resets', async () => {
    await open('linked');
    await click('size-Family');
    await click('pizza-Calzone');
    expect(text('naive-size')).toBe('Family');
    expect(text('linked-size')).toBe('Regular');
    await click('size-Regular');
    await click('pizza-Margherita');
    expect(text('linked-size')).toBe('Medium');
  });

  it('runs the effect once at start and once per batch of writes', async () => {
    await open('effect');
    expect(text('effect-sent')).toBe('📡 sent: 4 pizzas');
    await click('effect-add');
    await click('effect-add-three');
    expect(text('effect-pizzas')).toBe('8 🍕');
    expect(text('effect-sent')).toBe('📡 sent: 4 pizzas\n📡 sent: 5 pizzas\n📡 sent: 8 pizzas');
  });

  it('links the code-along to the first lab exercise', async () => {
    await open('code-along');
    expect(q('code-along-link').getAttribute('href')).toBe('/lab?example=pizza-1');
  });
});
