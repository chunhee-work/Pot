// Checks scripts/pr.mjs against a pretend GitHub: at every stage of a pull request it must name the right next step, and the
// merge command may only show up when the tests are green for exactly its last commit. Run: node tests/pr.mjs
import { stand } from '../scripts/pr.mjs';
let bad = 0;
const check = (ok, name, text = '') => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  — it said:\n' + text)); };

const LIVE = 'the-live-branch', NEWEST = 'a'.repeat(40), HEAD = 'b'.repeat(40), TRIAL = 'c'.repeat(40), OLD = 'd'.repeat(40);
const ago = (minutes) => new Date(Date.now() - minutes * 60e3).toISOString();
const good = { id: 66, status: 'completed', conclusion: 'success', run_started_at: ago(200) }, red = { ...good, id: 77, conclusion: 'failure' };
const waiting = (minutes, status = 'queued') => ({ ...good, status, conclusion: null, run_started_at: ago(minutes) });
const job = (more = {}) => [{ id: 5, conclusion: 'failure', html_url: 'https://job/5', steps: [{ name: 'the tests', conclusion: 'failure' }], ...more }];

/** Pull request 7 on a pretend GitHub. `pr` may be a list: GitHub answers the first, then the second, … then the last again and again.
    `runs` are the runs of site-tests for its last commit, the newest first; `others` are the repository's newest pull requests;
    `here` is the commit that tests/all.mjs found green on this machine. */
async function ask({ pr = {}, behind = 0, runs = [good], jobs = [], logs = {}, trial = [NEWEST, HEAD], others = [], here = '' } = {}) {
  const answers = [pr].flat(); let waits = 0;
  const said = await stand('7', async (path) => {
    if (path === '') return { default_branch: LIVE };
    if (path === `/commits/${LIVE}`) return { sha: NEWEST };
    if (path === `/commits/${TRIAL}`) return { parents: trial.map((sha) => ({ sha })) };
    if (path === '/pulls/7') return { number: 7, title: 'T', state: 'open', draft: false, merged: false, mergeable: true, merge_commit_sha: TRIAL,
      base: { ref: LIVE }, head: { ref: 'my-branch', sha: HEAD, repo: { full_name: 'chunhee-work/Pot' } }, ...(answers.length > 1 ? answers.shift() : answers[0]) };
    if (path === `/compare/${LIVE}...${HEAD}`) return { behind_by: behind };
    if (path.startsWith('/pulls?state=all')) return others;
    if (path.startsWith('/actions/workflows/site-tests.yml/runs?') && path.includes(`head_sha=${HEAD}`)) return { workflow_runs: runs };
    if (path.startsWith('/actions/runs/77/jobs')) return { jobs };
    const job = /^\/actions\/jobs\/(\d+)\/logs$/.exec(path);
    if (job) { if (!(job[1] in logs)) throw new Error('404'); return logs[job[1]]; }
    throw new Error('asked for ' + path);
  }, async () => { waits++; }, here);
  return { ...said, waits, merge: /pulls\/7\/merge\b/.test(said.text), preview: said.text.includes(`"ref":"my-branch","sha":"${TRIAL}"`) };
}

let r = await ask();
check(r.ready && r.merge && r.preview && r.text.includes('node tests/files.mjs') && r.text.includes(`sha=${HEAD}`) && r.text.includes('Approved by Chun Hee') && !/not on GitHub/.test(r.text) && !r.text.includes('"target"'), 'Tests green, nothing newer is live: shows the preview and how to merge exactly this commit', r.text);
check(new RegExp(`commits/${LIVE}[^\\n]*= ${NEWEST} [^\\n]*&&[^\\n]*/merge `).test(r.text), 'The merge line first looks whether the live version is still the one it was tested with', r.text);
r = await ask({ pr: { draft: true }, runs: [] });
check(!r.ready && !r.merge && r.preview && /NEXT.*ready_for_review/s.test(r.text), 'A draft: a preview is possible, the next step is to mark it ready', r.text);
r = await ask({ behind: 3, trial: [OLD, HEAD] });
check(!r.ready && !r.merge && !r.preview && !r.waits && /\b3\b/.test(r.text) && /NEXT.*update-branch/s.test(r.text), 'Something newer is live: that comes in first, however green it was, and before any preview', r.text);
r = await ask({ behind: 1, pr: { mergeable: null } });
check(!r.ready && !r.merge && !r.preview && !r.waits && /NEXT.*update-branch.*git merge/s.test(r.text), 'Something newer is live, and GitHub does not know whether it conflicts: names both ways, waits for nothing', r.text);
r = await ask({ pr: { mergeable: false }, behind: 3, trial: [OLD, HEAD] });
check(!r.ready && !r.merge && !r.preview && /NEXT.*git merge/s.test(r.text), 'A conflict: no preview, no merge, the next step is to solve it', r.text);

for (const status of ['queued', 'in_progress']) { r = await ask({ runs: [waiting(9, status)] }); check(!r.ready && !r.merge && /NEXT.*(wait|again)/is.test(r.text) && !r.text.includes('tests/all.mjs'), `Tests ${status}: wait`, r.text); }
for (const [what, runs] of [['No result yet', []], ['It was tested as a draft only, which is not a test', [{ ...good, conclusion: 'skipped' }]], ['Waiting for a machine for an hour', [waiting(60)]]]) {
  r = await ask({ runs }); check(!r.ready && !r.merge && r.text.includes('node tests/all.mjs'), `${what}: no merge, and it says what to do when GitHub never starts`, r.text);
}
r = await ask({ runs: [red, good] }); check(!r.ready && !r.merge, 'Green first and red later is red', r.text);
r = await ask({ runs: [{ ...good, conclusion: 'skipped' }, good, red] }); check(r.ready && r.merge, 'Red first and green later is green', r.text);

const log = (...lines) => ({ 5: lines.map((l) => `2026-01-01T00:00:00.1Z ${l}\n`).join('') });
r = await ask({ runs: [red], jobs: job(), logs: log('PASS one', 'FAIL Green when it was alone  — slow', 'FAIL The film plays  — still', 'Once more, by itself: files, review-flows 2/6', 'FAIL The film plays  — still', 'Red: review-flows 2/6', 'FAIL The film plays  — still') });
check(!r.ready && !r.merge && r.text.split('FAIL The film plays').length === 2 && r.text.includes('Red: review-flows 2/6') && !/PASS one|Green when/.test(r.text) && /NEXT.*repair/is.test(r.text) && !r.text.includes('rerun'), 'Red twice: names what was red both times, and that it needs a repair', r.text);
r = await ask({ runs: [red], jobs: job(), logs: log('PASS one', 'FAIL The film plays  — still', 'The operation was canceled.') });
check(!r.ready && !r.merge && r.text.includes('https://job/5') && r.text.includes('/actions/runs/77/rerun-failed-jobs'), 'Red, but the tests never came to their end: how to run them once more', r.text);
r = await ask({ runs: [red], jobs: job() }); check(!r.ready && !r.merge && r.text.includes('https://job/5'), 'Red, and the log cannot be read: says where to look', r.text);
r = await ask({ runs: [red], jobs: job({ steps: [] }) }); check(!r.ready && !r.merge && /minutes/.test(r.text) && r.text.includes('node tests/all.mjs'), "Red without having run anything: this month's free minutes are used up", r.text);

for (const [what, runs, jobs, ok] of [['never started', [], [], true], ['has had no machine for an hour', [waiting(60)], [], true], ['stopped before its first step', [red], job({ steps: [] }), true], ['really found something', [red], job(), false], ['is still at it', [waiting(9, 'in_progress')], [], false]]) {
  r = await ask({ runs, jobs, here: HEAD }); check(r.ready === ok && r.merge === ok && r.text.includes('Tests ran on another machine') === ok, `Green on this machine counts when GitHub ${what}: ${ok ? 'yes, and the merge says so' : 'no'}`, r.text);
  if (ok) { r = await ask({ runs, jobs, here: OLD }); check(!r.ready && !r.merge && r.text.includes('node tests/all.mjs'), `Green on this machine, but for an older commit, and GitHub ${what}: does not count`, r.text); }
}
r = await ask({ here: HEAD, behind: 1, runs: [] }); check(!r.ready && !r.merge, 'Green on this machine does not skip what is newer on the live site', r.text);

r = await ask({ pr: [{ mergeable: null }, { mergeable: null }, {}] }); check(r.ready && r.waits === 2, 'GitHub is still thinking about conflicts: waits for it', r.text);
r = await ask({ pr: { mergeable: null } }); check(!r.ready && !r.merge && !r.preview && /again/.test(r.text), 'GitHub never answers about conflicts: says so, promises nothing', r.text);
r = await ask({ trial: [OLD, HEAD] }); check(r.waits > 2 && !r.ready && !r.merge && !r.preview && /again/.test(r.text), 'GitHub has not merged the last commit on trial yet: waits for it, then no preview', r.text);

const merged = { merged: true, state: 'closed', merge_commit_sha: OLD }, undo = { number: 9, title: '撤掉 #7：图片不见了', state: 'open', merged_at: null };
r = await ask({ pr: merged, others: [{ ...undo, title: '撤掉 #77' }, { ...undo, state: 'closed' }] });
check(!r.merge && r.text.includes(`"ref":"${LIVE}","sha":"${NEWEST}"`) && r.text.includes('"target":"production"') && r.text.includes('"idOrUrl":"chunhee-portfolio.vercel.app"'), 'Merged: the newest commit of the live branch goes online, also when others were merged since', r.text);
check(r.text.includes(`git revert -m 1 ${OLD}`) && !/PR 9\b/.test(r.text), 'Merged: names the command that takes exactly this merge back', r.text);
for (const [what, more] of [['open', {}], ['merged', { state: 'closed', merged_at: '2026-01-01T00:00:00Z' }]]) {
  r = await ask({ pr: merged, others: [{ ...undo, ...more }] }); check(r.text.includes(`PR 9 (${what})`) && !r.text.includes('git revert'), `Merged, and a pull request that takes it back is ${what}: names that one instead`, r.text);
}
r = await ask({ pr: { ...merged, base: { ref: 'staging' } } }); check(!r.merge && !r.preview && !r.text.includes('"target"') && !r.text.includes('git revert') && /staging/.test(r.text), 'Merged into another branch than the live one: nothing to put online, nothing to take back', r.text);
r = await ask({ pr: { state: 'closed' } }); check(!r.merge && !r.preview && !r.text.includes('"target"') && /closed/i.test(r.text), 'Closed without a merge: nothing to do', r.text);
r = await ask({ pr: { base: { ref: 'staging' } } }); check(!r.ready && !r.merge && /staging/.test(r.text) && /cherry-pick/.test(r.text) && !/PATCH/.test(r.text), 'It goes into another branch than the live one: no merge, and only its own commits come along to the live one', r.text);
for (const repo of [{ full_name: 'stranger/Pot' }, null]) { r = await ask({ pr: { head: { ref: 'my-branch', sha: HEAD, repo } } }); check(!r.ready && !r.merge && !r.preview, `From ${repo ? "a stranger's copy" : 'a copy that is gone'}: no merge, no preview`, r.text); }

process.exit(bad ? 1 : 0);
