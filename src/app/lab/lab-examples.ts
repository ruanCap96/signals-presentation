import {
  COMPUTED_DEMO,
  COMPUTED_MODEL_CODE,
  GETTER_CODE,
  TRACKING_CODE,
} from './reactivity-examples';

export interface LabExample {
  id: string;
  label: string;
  code: string;
  challenge?: string;
  hint?: string;
  solution?: string;
  expectedOutput?: string;
}

const EFFECT_CODE = `
function miniEffect(run: () => void) {
  const consumer: Consumer = { sources: new Set(), invalidate: refresh };
  function refresh() {
    for (const source of consumer.sources) source.delete(consumer);
    consumer.sources.clear();
    const previous = activeConsumer;
    activeConsumer = consumer;
    try { run(); } finally { activeConsumer = previous; }
  }
  refresh();
  return () => {
    for (const source of consumer.sources) source.delete(consumer);
    consumer.sources.clear();
  };
}

const count = miniSignal(0);
const stop = miniEffect(() => log('Observed:', count()));
count.set(1);
stop();
count.set(2); // No observer left`;

const PIZZA_ORDER_SOLUTION = `const pizzas = signal(4);
const guests = signal(10);

const slices = computed(() => pizzas() * 8);
const perGuest = computed(() => slices() / guests());
const enough = computed(() => perGuest() >= 3);
log('Per guest:', perGuest().toFixed(1), 'Enough?', enough());

guests.update(n => n + 1);
log('Per guest:', perGuest().toFixed(1), 'Enough?', enough());`;

/** Code-along for the Microsoft Night talk: one running pizza-order example. */
const codeAlong: readonly LabExample[] = [
  {
    id: 'pizza-1',
    label: 'Code-along 1 · the order as signals (5 min)',
    challenge:
      'Turn pizzas and guests into signals. Read them by calling them; change them with update() and set().',
    hint: 'const guests = signal(10); read guests(); write guests.update(n => n + 2) or pizzas.set(6).',
    code: `// Tonight's order. TODO: make pizzas and guests signals.
let pizzas = 4;
let guests = 10;
log('Pizzas:', pizzas, 'Guests:', guests);

// TODO: two more colleagues show up → update()
log('Guests now:', guests);

// TODO: we order exactly 6 pizzas → set()
log('Pizzas now:', pizzas);`,
    solution: `const pizzas = signal(4);
const guests = signal(10);
log('Pizzas:', pizzas(), 'Guests:', guests());

guests.update(n => n + 2);
log('Guests now:', guests());

pizzas.set(6);
log('Pizzas now:', pizzas());`,
    expectedOutput: 'Pizzas: 4 Guests: 10\nGuests now: 12\nPizzas now: 6',
  },
  {
    id: 'pizza-2',
    label: 'Code-along 2 · untangle with computed (7 min)',
    challenge:
      'The second log says "Enough? true" with 2.9 slices each. Replace the hand-synced variables with computed() and delete every manual update.',
    hint: 'slices = computed(() => pizzas() * 8); perGuest reads slices() and guests(); enough reads perGuest().',
    code: `const pizzas = signal(4);
const guests = signal(10);

// Hand-synced derived state
let slices = pizzas() * 8;
let perGuest = slices / guests();
let enough = perGuest >= 3;
log('Per guest:', perGuest.toFixed(1), 'Enough?', enough);

guests.update(n => n + 1);
perGuest = slices / guests();
// forgot to update enough…
log('Per guest:', perGuest.toFixed(1), 'Enough?', enough);`,
    solution: PIZZA_ORDER_SOLUTION,
    expectedOutput: 'Per guest: 3.2 Enough? true\nPer guest: 2.9 Enough? false',
  },
  {
    id: 'pizza-3',
    label: 'Code-along 3 · add a pizza, don’t mutate (6 min)',
    challenge:
      'The total ignores the Hawaiian. Add it with update() and a new array. Bonus: make the Margherita €1 cheaper without mutating it.',
    hint: 'order.update(list => [...list, hawaiian]). For the bonus, map() and return { ...p, price: p.price - 1 } for the Margherita.',
    code: `type Pizza = { name: string; price: number };
const order = signal<Pizza[]>([
  { name: 'Margherita', price: 11 },
  { name: 'Pepperoni', price: 13 },
]);
const total = computed(() => order().reduce((sum, p) => sum + p.price, 0));
log('Total:', total());

// Someone wants a Hawaiian (no judgement)
order().push({ name: 'Hawaiian', price: 12 });
log('Total:', total());

// TODO bonus: Margherita €1 cheaper`,
    solution: `type Pizza = { name: string; price: number };
const order = signal<Pizza[]>([
  { name: 'Margherita', price: 11 },
  { name: 'Pepperoni', price: 13 },
]);
const total = computed(() => order().reduce((sum, p) => sum + p.price, 0));
log('Total:', total());

order.update(list => [...list, { name: 'Hawaiian', price: 12 }]);
log('Total:', total());

order.update(list =>
  list.map(p => (p.name === 'Margherita' ? { ...p, price: p.price - 1 } : p)),
);
log('Total:', total());`,
    expectedOutput: 'Total: 24\nTotal: 36\nTotal: 35',
  },
  {
    id: 'pizza-4',
    label: 'Code-along 4 · bonus: linkedSignal (7 min)',
    challenge:
      'A Calzone in Family size? size must stay writable but reset when the pizza changes. Part 2 goes deeper.',
    hint: 'computed() is read-only and signal() never hears about the pizza. Try linkedSignal(() => sizes()[0]).',
    code: `const menu: Record<string, string[]> = {
  Margherita: ['Medium', 'Large', 'Family'],
  Calzone: ['Regular'],
};
const pizza = signal('Margherita');
const sizes = computed(() => menu[pizza()]);

// TODO: writable AND reset when the pizza changes
const size = signal(sizes()[0]);

size.set('Family');
log(pizza(), size());
pizza.set('Calzone');
log(pizza(), size());`,
    solution: `const menu: Record<string, string[]> = {
  Margherita: ['Medium', 'Large', 'Family'],
  Calzone: ['Regular'],
};
const pizza = signal('Margherita');
const sizes = computed(() => menu[pizza()]);

const size = linkedSignal(() => sizes()[0]);

size.set('Family');
log(pizza(), size());
pizza.set('Calzone');
log(pizza(), size());`,
    expectedOutput: 'Margherita Family\nCalzone Regular',
  },
];

export const labExamples: readonly LabExample[] = [
  ...codeAlong,
  {
    id: 'signal',
    label: 'signal: set & update',
    code: `const count = signal(0);
log('Initial:', count());

count.set(5);
log('After set:', count());

count.update(n => n + 1);
log('After update:', count());`,
  },
  {
    id: 'computed',
    label: 'computed: lazy & cached',
    code: `const count = signal(1);
let runs = 0;
const doubled = computed(() => {
  runs++;
  return count() * 2;
});

log('Not read yet, runs:', runs);
log(doubled(), doubled(), 'runs:', runs);

count.set(4);
log(doubled(), 'runs:', runs);`,
  },
  {
    id: 'mutate',
    label: 'gotcha: mutate vs replace',
    code: `const items = signal<string[]>([]);
const itemCount = computed(() => items().length);
log('Start:', itemCount());

items().push('Passport');
log('After push:', itemCount(), 'but array has', items().length);

// TODO: add 'Visa' by returning a NEW array.
items.update(list => list);
log('After update:', itemCount());`,
    challenge:
      'Predict why push() leaves the cached count unchanged, then add a new item immutably.',
    hint: 'The signal sees the same array reference after push(). Return a new array from update().',
    solution: `const items = signal<string[]>([]);
const itemCount = computed(() => items().length);
log('Start:', itemCount());

items().push('Passport');
log('After push:', itemCount(), 'but array has', items().length);

items.update(list => [...list, 'Visa']);
log('After update:', itemCount());`,
    expectedOutput: 'Start: 0\nAfter push: 0 but array has 1\nAfter update: 2',
  },
  {
    id: 'getter-challenge',
    label: 'Deep dive 1 · build a getter (5 min)',
    challenge:
      'Make read() return the stored value. Make set() replace it. Optional: add update().',
    hint: 'Both functions close over the same value variable. No Angular import is needed.',
    code: GETTER_CODE.replace('() => value', '() => initial').replace(
      'if (!Object.is(value, next)) value = next;',
      '// TODO: replace value with next.',
    ),
    solution: GETTER_CODE,
    expectedOutput: '1\n2',
  },
  {
    id: 'mini-signal',
    label: 'Deep dive 2 · track readers (5 min)',
    code: TRACKING_CODE.replace(
      'if (activeConsumer) consumers.add(activeConsumer);',
      '// TODO: remember the active consumer.',
    ).replace('for (const consumer of consumers) consumer();', '// TODO: notify the consumers.'),
    challenge:
      'Complete the two TODOs. A read registers the active consumer; a changed value notifies it.',
    hint: 'Add activeConsumer to consumers during read(). In set(), call each stored callback after updating.',
    solution: TRACKING_CODE,
    expectedOutput: 'Tracked read: 0\nReader invalidated',
  },
  {
    id: 'computed-challenge',
    label: 'Deep dive 3 · cache a computed (8 min)',
    code:
      COMPUTED_MODEL_CODE.replace(
        'dirty = true;\n      for',
        '// TODO: mark this cached value dirty.\n      for',
      ) + COMPUTED_DEMO,
    challenge: 'Fix invalidation so the next read recalculates, but repeated reads use the cache.',
    hint: 'invalidate() must mark the value dirty, without calling calculate(). Bonus: test a conditional branch.',
    solution: COMPUTED_MODEL_CODE + COMPUTED_DEMO,
    expectedOutput:
      'Before read, runs: 0\nRead: 2 2 runs: 1\nAfter write, runs: 1\nNext read: 8 runs: 2',
  },
  {
    id: 'equality-challenge',
    label: 'Deep dive 4 · equality and mutation (5 min)',
    code: `const user = signal({ name: 'Sam', age: 30 });
const age = computed(() => user().age);
log('Initial:', age());
user.update(current => {
  current.age++;
  return current; // TODO: return a new object instead.
});
log('After update:', age());`,
    challenge: 'The object changed but the computed did not. Fix update() without losing the name.',
    hint: 'Copy the old properties, then replace age: ({ ...current, age: current.age + 1 }).',
    solution: `const user = signal({ name: 'Sam', age: 30 });
const age = computed(() => user().age);
log('Initial:', age());
user.update(current => ({ ...current, age: current.age + 1 }));
log('After update:', age());`,
    expectedOutput: 'Initial: 30\nAfter update: 31',
  },
  {
    id: 'effect-challenge',
    label: 'Deep dive 5 · bonus: an eager observer (5 min)',
    code:
      COMPUTED_MODEL_CODE +
      EFFECT_CODE.replace(
        'try { run(); } finally',
        'try { /* TODO: invoke run while this consumer is active. */ } finally',
      ),
    challenge:
      'Complete miniEffect, then stop it. Unlike Angular effects, this toy runs synchronously.',
    hint: 'Call run() inside try. Cleanup removes the observer from every producer it read.',
    solution: COMPUTED_MODEL_CODE + EFFECT_CODE,
    expectedOutput: 'Observed: 0\nObserved: 1',
  },
  {
    id: 'loop',
    label: 'loops run off the UI thread',
    code: `// Runs in a Web Worker: an endless loop is stopped
// after 3 seconds instead of freezing the page.
let total = 0;
for (let i = 1; i <= 1_000_000; i++) total += i;
log('Sum:', total);

// while (true) {}`,
  },
];
