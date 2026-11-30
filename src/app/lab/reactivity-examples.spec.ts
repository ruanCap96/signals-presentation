import { computed, linkedSignal, signal } from '@angular/core';
import { transform } from 'sucrase';

import { labExamples } from './lab-examples';
import {
  COMPUTED_DEMO,
  COMPUTED_MODEL_CODE,
  GETTER_CODE,
  TRACKING_CODE,
} from './reactivity-examples';

function execute(source: string): string {
  const lines: string[] = [];
  const { code } = transform(source, { transforms: ['typescript'], filePath: 'example.ts' });
  new Function('signal', 'computed', 'linkedSignal', 'log', `"use strict";\n${code}`)(
    signal,
    computed,
    linkedSignal,
    (...values: unknown[]) => lines.push(values.join(' ')),
  );
  return lines.join('\n');
}

describe('runnable teaching examples', () => {
  it('runs the getter and tracked-reader stages', () => {
    expect(execute(GETTER_CODE)).toBe('1\n2');
    expect(execute(TRACKING_CODE)).toBe('Tracked read: 0\nReader invalidated');
  });

  it('does not eagerly calculate and reuses a computed cache', () => {
    expect(execute(COMPUTED_MODEL_CODE + COMPUTED_DEMO)).toBe(
      'Before read, runs: 0\nRead: 2 2 runs: 1\nAfter write, runs: 1\nNext read: 8 runs: 2',
    );
  });

  it('removes stale branch dependencies and propagates through nested computeds', () => {
    expect(
      execute(
        COMPUTED_MODEL_CODE +
          `
const chooseLeft = miniSignal(true);
const left = miniSignal(1);
const right = miniSignal(10);
let runs = 0;
const selected = miniComputed(() => {
  runs++;
  return chooseLeft() ? left() : right();
});
const doubled = miniComputed(() => selected() * 2);
log(doubled(), runs);
chooseLeft.set(false);
log(doubled(), runs);
left.set(5);
log(doubled(), runs);
right.set(11);
log(doubled(), runs);`,
      ),
    ).toBe('2 1\n20 2\n20 2\n22 3');
  });

  for (const example of labExamples.filter((entry) => entry.solution && entry.expectedOutput)) {
    it(`executes the solution for ${example.id} with its advertised output`, () => {
      expect(execute(example.solution!)).toBe(example.expectedOutput);
      expect(execute(example.code)).not.toBe(example.expectedOutput);
    });
  }
});
