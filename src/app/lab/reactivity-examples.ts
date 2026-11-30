export const GETTER_CODE = `function miniSignal<T>(initial: T) {
  let value = initial;
  const read = () => value;
  const set = (next: T) => {
    if (!Object.is(value, next)) value = next;
  };
  return Object.assign(read, { set });
}

const count = miniSignal(1);
log(count());
count.set(2);
log(count());`;

export const TRACKING_CODE = `type Consumer = () => void;
let activeConsumer: Consumer | null = null;

function miniSignal<T>(initial: T) {
  let value = initial;
  const consumers = new Set<Consumer>();
  const read = () => {
    if (activeConsumer) consumers.add(activeConsumer);
    return value;
  };
  const set = (next: T) => {
    if (Object.is(value, next)) return;
    value = next;
    for (const consumer of consumers) consumer();
  };
  return Object.assign(read, { set });
}

const count = miniSignal(0);
const previous = activeConsumer;
activeConsumer = () => log('Reader invalidated');
try {
  log('Tracked read:', count());
} finally {
  activeConsumer = previous;
}
count.set(1);
count.set(1); // Equal: no second notification`;

export const COMPUTED_MODEL_CODE = `type Consumer = { invalidate(): void; sources: Set<Set<Consumer>> };
let activeConsumer: Consumer | null = null;

function track(consumers: Set<Consumer>) {
  if (!activeConsumer) return;
  consumers.add(activeConsumer);
  activeConsumer.sources.add(consumers);
}

function miniSignal<T>(initial: T) {
  let value = initial;
  const consumers = new Set<Consumer>();
  const read = () => { track(consumers); return value; };
  const set = (next: T) => {
    if (Object.is(value, next)) return;
    value = next;
    for (const consumer of [...consumers]) consumer.invalidate();
  };
  return Object.assign(read, { set });
}

function miniComputed<T>(calculate: () => T) {
  let value: T;
  let dirty = true;
  let evaluating = false;
  const consumers = new Set<Consumer>();
  const consumer: Consumer = {
    sources: new Set(),
    invalidate() {
      if (dirty) return;
      dirty = true;
      for (const reader of [...consumers]) reader.invalidate();
    },
  };
  return () => {
    if (evaluating) throw new Error('Cycle in miniComputed');
    track(consumers);
    if (dirty) {
      for (const source of consumer.sources) source.delete(consumer);
      consumer.sources.clear();
      const previous = activeConsumer;
      activeConsumer = consumer;
      evaluating = true;
      try {
        value = calculate();
        dirty = false;
      } finally {
        evaluating = false;
        activeConsumer = previous;
      }
    }
    return value;
  };
}`;

export const COMPUTED_DEMO = `
const count = miniSignal(1);
let runs = 0;
const doubled = miniComputed(() => { runs++; return count() * 2; });
log('Before read, runs:', runs);
log('Read:', doubled(), doubled(), 'runs:', runs);
count.set(4);
log('After write, runs:', runs);
log('Next read:', doubled(), 'runs:', runs);`;
