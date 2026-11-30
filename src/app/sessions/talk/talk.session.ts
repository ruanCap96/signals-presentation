import { Session } from '../../shell/session';
import { ComputedSlide } from '../part-1/slides/computed/computed.slide';
import { GotchaSlide } from '../part-1/slides/gotcha/gotcha.slide';
import { WhatSlide } from '../part-1/slides/what/what.slide';
import { BeforeSlide } from './slides/before/before.slide';
import { DevtoolsSlide } from './slides/devtools/devtools.slide';
import { CliffhangerSlide } from './slides/cliffhanger/cliffhanger.slide';
import { TalkEffectSlide } from './slides/effect/effect.slide';
import { TalkIntroSlide } from './slides/intro/intro.slide';
import { HowSlide } from './slides/how/how.slide';
import { ModernSlide } from './slides/modern/modern.slide';
import { NoiseSlide } from './slides/noise/noise.slide';
import { Part2TeaserSlide } from './slides/part-2-teaser/part-2-teaser.slide';
import { QuestionsSlide } from './slides/questions/questions.slide';
import { TalkRecapSlide } from './slides/recap/recap.slide';
import { UntangleSlide } from './slides/untangle/untangle.slide';
import { WorkshopSlide } from './slides/workshop/workshop.slide';

export const talk: Session = {
  id: 'talk',
  title: 'Angular Signals · Separating the signal from the noise',
  slides: [
    {
      id: 'intro',
      title: 'Angular Signals',
      hero: true,
      minutes: 4,
      interactive: true,
      component: TalkIntroSlide,
      notes: `Start on the scrambled "noise" title while the pizza chatter settles. Thank Frank & Vincent.
"I'm Ruan Hart, a full stack software engineer from South Africa, living in the Netherlands for two years now. Ja, wij kunnen dit in het Nederlands doen, maar… let's keep it to English ;)"
Click "📡 Tune in": tonight is about separating the signal from the noise.
Goal: by the end you can explain what a signal is, how writable and computed signals work, and why they keep state from turning into a tangled web.
What to expect (say it, don't show it): a bug we've all written, signal() and computed() to fix it, how Angular knows what changed, linkedSignal and effect in action, then a code-along.
"Any questions before we begin?"`,
    },
    {
      id: 'noise',
      title: 'The noise: hand-synced state',
      lead: "Tonight's pizza order in plain TypeScript, the way many of us wrote it.",
      minutes: 5,
      interactive: true,
      component: NoiseSlide,
      notes: `Walk the code one block at a time; each step highlights what to look at.
1. The fields: two facts that change (pizzas, guests), a constant (8 slices per pizza) and two derived values (perGuest, enough).
2. addPizza(): updates the fact, then every derived value by hand.
3. addGuest(): the live order appears. Click "+ a hungry colleague": 2.9 slices each, still "yes". Pause and let someone spot it.
4. What's wrong?: the missing line appears and the stale value turns red. Click "+ one pizza": it looks right again, because addPizza() recalculates everything. A bug that fixes itself by accident is the worst kind.`,
    },
    {
      id: 'before',
      title: 'Before signals: how Angular did it',
      minutes: 4,
      interactive: true,
      component: BeforeSlide,
      notes: `For the Angular developers in the room: you already had answers to the noise. Each came with a trade-off.
1. A getter: perGuest is recalculated whenever the template is checked, so it's never stale. But it runs on every change detection pass, even if pizzas and guests didn't change. Cheap here; painful when the calculation is expensive or the list is long.
2. RxJS: BehaviorSubjects + combineLatest + map + async pipe. Precise and correct. But that's a lot of ceremony for one number, and newcomers get lost in it.
3. With signals: one line. As simple as the getter, as precise as RxJS. "Let's see how."
Don't bash RxJS; it remains the right tool for events and streams.`,
    },
    {
      id: 'what',
      title: 'What exactly is a signal?',
      lead: 'A value that tells Angular when it changes.',
      minutes: 5,
      interactive: true,
      component: WhatSlide,
      notes: `A signal is a wrapper around a value. Read it by calling it: firstName(). Write with set() or update().
Edit live: rename the value, run, click the buttons. Emphasize that reading looks like a function call — that's the hook Angular uses.
Worth saying once: all signal APIs are synchronous. After set(), the next read already returns the new value — no subscribe, no waiting. (Effects are the exception: they're scheduled.)
Contrast in one sentence: with a plain field Angular has to check whether something changed; with a signal it is told. Change detection still runs — signals give it better information.
Keep it short; the room will repeat this in the code-along.`,
    },
    {
      id: 'computed',
      title: 'computed(): derive, don’t sync',
      minutes: 5,
      interactive: true,
      component: ComputedSlide,
      notes: `Signals read inside computed() become its dependencies — no list to maintain.
Ask: when does fullName run? Answer: when it is read, and only if a dependency changed since last time. It is lazy and cached, and read-only.
Bridge: "Let's use this to fix tonight's pizza order."`,
    },
    {
      id: 'untangle',
      title: 'Untangling the order',
      lead: 'Two sources of truth, two derived values, zero sync code.',
      minutes: 5,
      interactive: true,
      component: UntangleSlide,
      notes: `Same order, rebuilt. One idea per step:
1. Sources: the two facts are signals. slices (8 per pizza) never changes, so it stays a plain constant: not everything needs to be a signal.
2. computed(): the two derived values. Each one says what it is, not when to update it.
3. Writes: each method changes only the fact. The live order appears; click "+ a hungry colleague": enough flips to ❌ no. Add a pizza: back to ✅.
4. Show the graph: computed builds this from the reads. Nobody wrote it down, nobody can forget it.
Easter egg: keep adding guests to 35 (with 13 pizzas). The view shows "3.0" but enough says ❌ no. Who notices? perGuest is really 2.97; the template only rounds it for display (toFixed(1)). The signal holds the truth; formatting is just presentation. Prove it on the DevTools slide, where the graph shows the raw value.`,
    },
    {
      id: 'gotcha',
      title: 'Gotcha: a new value, not the same object',
      minutes: 4,
      interactive: true,
      component: GotchaSlide,
      notes: `Mutation quiz. Ask the room to predict before each click.
Mutating a property doesn't call set(); returning the same object from update() isn't a new value (default equality is Object.is).
Rule of thumb: treat signal values as immutable. This comes back in the code-along with the pizza list.`,
    },
    {
      id: 'how',
      title: 'How does it know?',
      lead: 'Only the computeds that read a signal recalculate.',
      minutes: 5,
      interactive: true,
      component: HowSlide,
      notes: `The "magic" moment, in plain words. Untangle showed it's always correct; this shows it's precise.
1. Three signals: pizzas, drinks, guests.
2. Two computeds; the live panel appears with a run counter for each. Ask: "If I click + guest, which ones run again?" Let the room answer, then click: both, because both read guests. Then + pizza: only perGuest. + drink: only drinksPerGuest.
3. Show the lists: the highlighted lines are where the reads happen. Angular writes down each signal called while a computed runs, so it knows exactly who depends on what. No list to maintain, nothing to forget.
Last line: computed is lazy and cached. It doesn't run until the first read; after that, reading it again returns the cached value until something on its list changes. (The template re-renders on every click, but the untouched computed returns its cached value: its counter doesn't move.)
If asked about branches (if/else inside computed): only the signals read on the latest run count. That's Part 2 ("dynamic dependencies").`,
    },
    {
      id: 'devtools',
      title: 'See the graph for real',
      minutes: 2,
      interactive: true,
      component: DevtoolsSlide,
      notes: `A quick peek, not a tour. Prepare it before the talk: Angular DevTools extension installed, DevTools docked so the room can see it.
1. Angular tab → Components → select <app-devtools-slide>.
2. Click "Show Signal Graph": pizzas and guests feed perGuest, which feeds enough, which feeds the template. The list from the previous slide, drawn.
3. Click + guest and watch the nodes update.
If nobody caught the "3.0 but ❌ no" easter egg on "Untangling the order", show it here: the graph shows perGuest's real value (2.97…), not the rounded one.
Bonus if someone inspects another slide: you'll see helper signals like "guided" (the code-step highlighting). Real apps have noise in the graph too; select the component you care about.
If DevTools misbehaves on the projector, skip it: "We'll use this properly in Part 2."`,
    },
    {
      id: 'modern',
      title: 'Signals in modern Angular',
      minutes: 4,
      interactive: true,
      component: ModernSlide,
      notes: `Build the child component one line at a time, then wire it up.
1. input(): read-only, the parent sets it.
2. model(4): a writable signal that syncs back to the parent; 4 is the default. It replaces @Input() + @Output() pizzasChange.
3. The parent binds both; the live demo appears. "+ guest" flows down through input(). "+ pizza (from the child)" flows back up through model(), and the parent's pizzas() changes.
4. Also signals: queries (viewChild), RxJS interop (toSignal) and zoneless change detection. This deck runs without zone.js.`,
    },
    {
      id: 'linked',
      title: 'linkedSignal: derived, but editable',
      lead: 'The pizza decides the sizes; the guest picks one.',
      minutes: 4,
      interactive: true,
      component: CliffhangerSlide,
      notes: `A problem, two wrong tries, then the fix. Use it; don't dissect it.
1. Setup: the pizza decides which sizes exist. Pick Family, then Calzone in the live panel.
2. Try computed(): it follows the pizza, but it's read-only, so the guest can't pick.
3. Try signal(): writable, but it never hears about the pizza. Its value appears: still Family on a Calzone.
4. linkedSignal(): writable like a signal, resets like a computed. Its value appears: Regular.
Teaser: "What if Family is still on the menu after the switch? Part 2: linkedSignal can see the previous value."`,
    },
    {
      id: 'effect',
      title: 'effect: talk to the outside world',
      lead: 'Signals in, side effect out.',
      minutes: 4,
      interactive: true,
      component: TalkEffectSlide,
      notes: `The "pizzeria" is simulated: think an API call, localStorage, analytics, a chart library.
1. The effect is highlighted. The log shows one run at start. Click + one pizza: one more run. Click + 3 in one click: three writes, ONE run with the final value. Effects are scheduled, not run on every set().
2. When not to use it: copying state into another signal with an effect.
3. Derive it instead: if it can be computed, compute it. Values that are derived AND user-editable: linkedSignal (previous slide).
4. Where it fits: logging, storage, custom DOM, canvas/chart libraries. Angular's own tip: "There are no situations where effect is good, only situations where it is appropriate."
Keep it light. Part 2: cleanup (onCleanup), untracked reads, and why HTTP belongs in httpResource rather than an effect.`,
    },
    {
      id: 'recap',
      title: 'True or false?',
      minutes: 2,
      interactive: true,
      component: TalkRecapSlide,
      notes: `Read each claim, let the room shout true or false, then click to reveal.
One true, three false: each false one is a mistake from tonight (lazy computed, mutation, effect for syncing).`,
    },
    {
      id: 'part-2',
      title: 'Part 2 · casual Friday',
      lead: 'Where do we go deeper?',
      minutes: 2,
      interactive: true,
      component: Part2TeaserSlide,
      notes: `Click one or two cards for a sneak peek; don't explain the code.
Debugger: Joshua Morony's "How to deeply understand Angular signals" approach — step into Angular's source.
Build your own: the runnable homemade signal.
HTTP: httpResource turns a signal-driven URL into a request with value, loading and error states.
effect & linkedSignal for real: cleanup, untracked reads, keeping a previous choice.`,
    },
    {
      id: 'code-along',
      title: 'Code-along',
      minutes: 2,
      interactive: true,
      component: WorkshopSlide,
      notes: `Step 1 is live on the slide. Do it together: turn the two variables into signals, update() and set() them, Run (Ctrl/Cmd+Enter).
60-minute version: stop after step 1, share the link, go to questions.
90-minute version: pairs (one laptop per pair is fine) take steps 2–4 in the lab, ~25 minutes, then 5 minutes of "what surprised you?". Each step has a hint, expected output and solution.`,
    },
    {
      id: 'questions',
      title: 'Questions',
      minutes: 3,
      interactive: true,
      component: QuestionsSlide,
      notes: `Take questions from the room first. If it's quiet, click one of the common questions to get it going.
Remind: read-along and code-along links, Part 2 on a casual Friday.`,
    },
  ],
};
