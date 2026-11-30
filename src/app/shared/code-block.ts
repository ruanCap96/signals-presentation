import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Token kinds map onto VS Code's default Dark+ theme colours (see theme.css). */
type TokenKind =
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'control'
  | 'api'
  | 'function'
  | 'type'
  | 'variable'
  | 'plain';
interface Token {
  kind: TokenKind;
  text: string;
}

const KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'function',
  'class',
  'readonly',
  'private',
  'public',
  'protected',
  'new',
  'void',
  'type',
  'interface',
  'extends',
  'implements',
  'this',
  'true',
  'false',
  'null',
  'undefined',
  'typeof',
  'as',
  'in',
  'of',
  'constructor',
]);
const CONTROL = new Set([
  'return',
  'if',
  'else',
  'for',
  'while',
  'try',
  'catch',
  'finally',
  'throw',
  'import',
  'export',
  'from',
  'await',
  'async',
  '@if',
  '@for',
  '@else',
]);
const APIS = new Set([
  'signal',
  'computed',
  'effect',
  'input',
  'model',
  'asReadonly',
  'toSignal',
  'toObservable',
  'linkedSignal',
  'httpResource',
  'resource',
  'viewChild',
  'set',
  'update',
  'next',
  'subscribe',
  'asObservable',
  'combineLatest',
  'map',
  'pipe',
  'select',
  'startWith',
]);

const TOKEN =
  /(\/\/.*$)|('[^']*'|"[^"]*"|`[^`]*`)|(\b\d[\d_.]*\b)|(@?[A-Za-z_$][\w$]*)/g;
const CALL = /^\s*(<[^>()]*>)?\s*\(/;

function wordKind(word: string, rest: string): TokenKind {
  if (CONTROL.has(word)) return 'control';
  if (KEYWORDS.has(word)) return 'keyword';
  if (APIS.has(word)) return 'api';
  if (CALL.test(rest)) return 'function';
  if (/^[A-Z]/.test(word)) return 'type';
  return 'variable';
}

export function highlight(code: string): Token[][] {
  return code.split('\n').map((line) => {
    const tokens: Token[] = [];
    let last = 0;
    for (const match of line.matchAll(TOKEN)) {
      const index = match.index ?? 0;
      if (index > last) tokens.push({ kind: 'plain', text: line.slice(last, index) });
      const [text, comment, str, num, word] = match;
      let kind: TokenKind = 'plain';
      if (comment) kind = 'comment';
      else if (str) kind = 'string';
      else if (num) kind = 'number';
      else if (word) kind = wordKind(word, line.slice(index + text.length));
      tokens.push({ kind, text });
      last = index + text.length;
    }
    if (last < line.length) tokens.push({ kind: 'plain', text: line.slice(last) });
    return tokens;
  });
}

@Component({
  selector: 'app-code',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './code-block.html',
})
export class CodeBlock {
  readonly code = input.required<string>();
  readonly file = input<string>();
  /** 1-based lines to highlight; the other lines are dimmed. Empty or omitted: no focus. */
  readonly focus = input<readonly number[]>([]);
  /** When false, focused lines are highlighted without dimming the rest (a "whole picture" step). */
  readonly dimOthers = input(true);
  /** Reveal only the first n lines; later lines keep their space so the code does not jump. */
  readonly shown = input<number | null>(null);
  protected readonly lines = computed(() => highlight(this.code()));
  protected readonly focused = computed(() => new Set(this.focus()));
}

/** Pass as `focus` to dim a whole block while the audience looks elsewhere. */
export const DIM_ALL: readonly number[] = [0];

/** Inclusive 1-based line range for `focus`, e.g. lines(7, 12). */
export function lines(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}
