import { Session } from '../../shell/session';
import { DerivedVsSlide } from './slides/derived-vs/derived-vs.slide';
import { DialogSlide } from './slides/dialog/dialog.slide';
import { Part2IntroSlide } from './slides/intro/intro.slide';
import { SubjectsSlide } from './slides/subjects/subjects.slide';
import { ToolsSlide } from './slides/tools/tools.slide';
import { NextTopicsSlide } from './slides/next-topics/next-topics.slide';
import { BuildSlide } from './slides/build/build.slide';
import { NodeSlide } from './slides/node/node.slide';
import { PushPullSlide } from './slides/push-pull/push-pull.slide';
import { SourceSlide } from './slides/source/source.slide';
import { EffectSlide } from './slides/effect/effect.slide';
import { LinkedSlide } from './slides/linked/linked.slide';
import { ResourceSlide } from './slides/resource/resource.slide';

export const part2: Session = {
  id: 'part-2',
  title: 'Angular Signals · Part 2 (draft)',
  slides: [
    {
      id: 'intro',
      title: 'Angular Signals · Part 2',
      hero: true,
      minutes: 2,
      component: Part2IntroSlide,
      notes: `Draft session. Recap Part 1 in one sentence: signal holds a value, computed derives, templates read them.
Today: choose derived state, side effects, dependent selections or async resources deliberately.
Start with the topic the room voted for at Microsoft Night: the deep dive (node → debugger → build) or the APIs (effect → linkedSignal → resource).
The session is 50 minutes. Subjects is an optional refresher for a room already familiar with RxJS.`,
    },
    {
      id: 'node',
      title: 'Open the box: a signal is a getter over a node',
      lead: 'The callable API hides the graph bookkeeping.',
      minutes: 3,
      interactive: true,
      component: NodeSlide,
      notes: `Pick up where the talk's "How does it know?" ended.
This is a conceptual view of an internal node, not an API to depend on. The public signal is callable; internally Angular stores a value plus metadata (version, producers, consumers).
Click the setter and narrate "new value, new version". The counter is a teaching model, not a live read of private framework state.`,
    },
    {
      id: 'push-pull',
      title: 'Push the change, pull the value',
      lead: 'A write marks dependents; a later read recomputes.',
      minutes: 5,
      interactive: true,
      component: PushPullSlide,
      notes: `Builds on the talk's "How does it know?" slide: now the timing.
Predict the total. Read it. Change price twice: the snapshot doesn't move and the run counter stays at 1 until Read total() — then it runs once.
Push: a write notifies live consumers that something may have changed. Pull: a computed recomputes only when read, and only if needed. Writes never run a computed synchronously.
Live consumers (templates, effects) receive push invalidation; non-live computeds validate producer versions when pulled.`,
    },
    {
      id: 'source',
      title: 'Follow the code in the debugger',
      lead: 'Start at the primitive and trace one read and one write.',
      minutes: 5,
      component: SourceSlide,
      notes: `Inspired by Joshua Morony's "How to deeply understand Angular signals (...or anything)". The video uses an older Angular; point at concepts, not line numbers.
Prepare DevTools before presenting: Sources → search signalSetFn or producerAccessed in the source-mapped Angular dependency → breakpoint → click a demo setter → walk the call stack.
Installed code: node_modules/@angular/core/fesm2022/_effect-chunk.mjs. Follow signalSetFn → signalValueChanged → producerNotifyConsumers, then producerUpdateValueVersion and consumerPollProducersForChange.
Upstream main links may differ from the installed package; don't claim they are version-pinned.`,
    },
    {
      id: 'build',
      title: 'Build the small version',
      lead: 'Getter → tracked read → lazy computed. No Angular internals required.',
      minutes: 7,
      interactive: true,
      component: BuildSlide,
      notes: `Three runnable stages; Ctrl/Cmd+Enter runs, Next step opens the next stage.
1. A getter closes over a value, with equality in the setter.
2. During a consumer's work, reads register it; the setter notifies those readers.
3. miniComputed caches a value. Invalidation only sets dirty; a read calculates. It restores the previous consumer in finally and drops old dependencies on a fresh evaluation.
Original teaching code, not Angular source. It omits version polling, live/non-live consumers, scheduling and cached errors.
Don't type it all live; highlight track(), invalidate() and the read path. The lab's "Deep dive" challenges are the hands-on version.`,
    },
    {
      id: 'subjects',
      title: 'Before signals: Subject & BehaviorSubject',
      lead: 'Same steps — next a value, then subscribe late.',
      minutes: 3,
      interactive: true,
      component: SubjectsSlide,
      notes: `A BehaviorSubject starts at 0. Click ① next(1) first, then ② subscribe().
Subject: late subscriber gets nothing until the next emission.
BehaviorSubject: late subscriber gets the current value — that is why we used it for state.
A signal always has a current value, like a BehaviorSubject, but without subscribing.`,
    },
    {
      id: 'next-topics',
      title: 'Choose the right kind of reactivity',
      lead: 'Derive state first; reach for side effects deliberately.',
      minutes: 1,
      component: NextTopicsSlide,
      notes: `Use this as the map for the following demos. computed is the first choice for derived values.
effect connects to external systems. linkedSignal handles writable dependent state. resource manages async loading. toSignal bridges RxJS.`,
    },
    {
      id: 'effect',
      title: 'effect: cross the boundary to a side effect',
      minutes: 4,
      interactive: true,
      component: EffectSlide,
      notes: `The external recorder is simulated by an in-memory log. Read the actual effect callback in the component.
It runs initially, then runs again when a dependency changes; don't rely on synchronous execution at set().
Click increment. Cleanup for the previous value precedes the next observation. Navigate away: destruction also cleans up.
Use effects for analytics, imperative widgets or external storage, not to copy derived values into other signals.`,
    },
    {
      id: 'linked',
      title: 'linkedSignal: derived, but still writable',
      minutes: 4,
      interactive: true,
      component: LinkedSlide,
      notes: `Select Afternoon manually, then replace the available sessions. The selection becomes Evening.
An independent signal would keep stale state. A computed would be read-only.
This simple form resets to the first option when the source changes. The advanced source/computation form can preserve a previous selection if it remains valid.
No effect is needed to synchronize these two values.`,
    },
    {
      id: 'resource',
      title: 'resource: async data has a lifecycle',
      minutes: 5,
      interactive: true,
      component: ResourceSlide,
      notes: `This is a real Angular resource with a 400 ms offline loader, not a network request.
Show loading, resolved data, an error and recovery. Quickly change params while loading to demonstrate cancellation.
Only read value when hasValue() is true; value() can throw when the resource is in an error state.
The loader uses AbortSignal. For HTTP in application code, use httpResource with HttpClient configuration.
resource is for reads, not mutations. RxJS remains useful for event streams and richer async orchestration.`,
    },
    {
      id: 'derived-vs',
      title: 'Derived state: combineLatest vs computed',
      lead: 'Disable Save while the form is invalid or saving.',
      minutes: 3,
      interactive: true,
      component: DerivedVsSlide,
      notes: `Toggle the checkboxes — both buttons always agree.
combineLatest waits until every source has emitted — fine with BehaviorSubjects, a trap with HTTP or plain Subjects.
The async pipe's type includes null (no value yet), hence the ?? true fallback in the real template.
computed is synchronous: it always has a value, no fallback needed.
Next: this same pattern in a real form dialog with toSignal.`,
    },
    {
      id: 'dialog',
      title: 'In practice: forms, NgRx and signals together',
      lead: 'Reactive form + external loading state',
      minutes: 6,
      interactive: true,
      component: DialogSlide,
      notes: `The required FormControl starts invalid. Enter a name, then toggle saving: computed disables the demo Save button if either source says it should.
form.statusChanges is an Observable converted with toSignal. The saving BehaviorSubject is a local stand-in for a store selector; there is no NgRx dependency or private project code here.
requireSync is appropriate for BehaviorSubject's synchronous first emission, not for HTTP or arbitrary streams.
toSignal subscribes once and cleans up on destruction. initialValue is the value before the first emission, not an error fallback.
In an NgRx app prefer store.selectSignal where appropriate. Don't repeatedly call toSignal inside computed or a template.`,
    },
    {
      id: 'tools',
      title: 'Which tool when?',
      minutes: 2,
      component: ToolsSlide,
      notes: `Not "signals replace RxJS". They complement each other.
Signals: values on screen. RxJS: events and async over time (HTTP, debounce, websockets).
NgRx: shared app state — and the store can hand you signals.`,
    },
  ],
};
