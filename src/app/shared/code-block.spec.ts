import { highlight } from './code-block';

describe('highlight', () => {
  it('highlights code tokens', () => {
    const [line] = highlight("count = signal(0); // 'hi'");
    expect(line.find((t) => t.text === 'signal')?.kind).toBe('api');
    expect(line.at(-1)?.kind).toBe('comment');
  });

  it('highlights function declarations as keywords', () => {
    const [line] = highlight('function increment() {');
    expect(line[0]).toEqual({ kind: 'keyword', text: 'function' });
  });

  it('classifies tokens like VS Code Dark+', () => {
    const [line] = highlight('return this.total(5) + Order.count;');
    const kind = (text: string) => line.find((t) => t.text === text)?.kind;
    expect(kind('return')).toBe('control');
    expect(kind('this')).toBe('keyword');
    expect(kind('total')).toBe('function');
    expect(kind('5')).toBe('number');
    expect(kind('Order')).toBe('type');
    expect(kind('count')).toBe('variable');
  });
});
