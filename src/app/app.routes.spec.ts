import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { SessionShell } from './shell/session-shell';
import { part1 } from './sessions/part-1/part-1.session';
import { part2 } from './sessions/part-2/part-2.session';
import { talk } from './sessions/talk/talk.session';
import { TalkReadAlong } from './sessions/talk/read-along';
import { Lab } from './lab/lab';
import { withComponentInputBinding } from '@angular/router';

describe('routes', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    harness = await RouterTestingHarness.create();
  });

  it('redirects to the talk and keeps Part 1 reachable by URL', async () => {
    const shell = await harness.navigateByUrl('/', SessionShell);
    expect(TestBed.inject(Router).url).toBe('/talk');
    expect(shell.session()).toBe(talk);
    expect((await harness.navigateByUrl('/part-1', SessionShell)).session()).toBe(part1);
  });

  it('loads the extended talk, Part 2 and the lab', async () => {
    expect((await harness.navigateByUrl('/talk', SessionShell)).session()).toBe(talk);
    expect(await harness.navigateByUrl('/talk/read-along', TalkReadAlong)).toBeInstanceOf(
      TalkReadAlong,
    );
    expect((await harness.navigateByUrl('/part-2', SessionShell)).session()).toBe(part2);
    expect(await harness.navigateByUrl('/lab', Lab)).toBeInstanceOf(Lab);
  });
});
