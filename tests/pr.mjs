// Checks scripts/pr.mjs against a pretend GitHub: at every stage of a pull request it must name the right next step, and the merge
// command may only show up when Chun Hee said yes and the tests were green here for exactly its last commit. Run: node tests/pr.mjs
import { execFileSync } from 'node:child_process';
import { stand } from '../scripts/pr.mjs';
let bad = 0;
const check = (ok, name, text = '') => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  — it said:\n' + text)); };

const LIVE = 'the-live-branch', NEWEST = 'a'.repeat(40), HEAD = 'b'.repeat(40), TRIAL = 'c'.repeat(40), OLD = 'd'.repeat(40), MERGE = 'e'.repeat(40);
const other = { number: 9, title: 'Another one', state: 'open', merged_at: null, base: { ref: LIVE }, head: { ref: 'their-branch', sha: 'f'.repeat(40), repo: { full_name: 'chunhee-work/Pot' } } };

/** Pull request 7 on a pretend GitHub. `pr` may be a list: GitHub answers the first, then the second, … then the last again and again.
    `others` are the repository's newest pull requests (with `commits` where one has more than its last), `commits` those of number 7,
    `title` what the commit is called that merged it;
    `tested` is the commit that tests/all.mjs found green on this machine, `yes` what the thread says about Chun Hee's yes. Both are
    there unless a check takes them away. */
async function ask({ pr = {}, behind = 0, trial = [NEWEST, HEAD], others = [], commits = [HEAD], title = 'Merge pull request #7 from chunhee-work/my-branch', tested = HEAD, yes = '决定卡，12-23 18:20' } = {}) {
  const answers = [pr].flat(); let waits = 0;
  const said = await stand('7', async (path) => {
    if (path === '') return { default_branch: LIVE };
    if (path === `/commits/${LIVE}`) return { sha: NEWEST };
    if (path === `/commits/${TRIAL}`) return { parents: trial.map((sha) => ({ sha })) };
    if (path === `/commits/${OLD}`) return { commit: { message: title } };
    if (path.startsWith('/pulls/7/commits')) return commits.map((sha) => ({ sha, parents: sha === MERGE ? [{}, {}] : [{}] }));
    const p = others.find((p) => path.startsWith(`/pulls/${p.number}/commits`)); if (p) return (p.commits ?? [p.head.sha]).map((sha) => ({ sha }));
    if (path === '/pulls/7') return { number: 7, title: 'T', state: 'open', draft: false, merged: false, mergeable: true, merge_commit_sha: TRIAL,
      base: { ref: LIVE }, head: { ref: 'my-branch', sha: HEAD, repo: { full_name: 'chunhee-work/Pot' } }, ...(answers.length > 1 ? answers.shift() : answers[0]) };
    if (path === `/compare/${LIVE}...${HEAD}`) return { behind_by: behind };
    if (path.startsWith('/pulls?state=all')) return others;
    throw new Error('asked for ' + path);
  }, async () => { waits++; }, { tested, yes });
  return { ...said, waits, merge: /pulls\/7\/merge\b/.test(said.text), preview: said.text.includes(`"ref":"my-branch","sha":"${TRIAL}"`) };
}

let r = await ask();
check(r.ready && r.merge && r.preview && r.text.includes('node tests/files.mjs') && r.text.includes(`sha=${HEAD}`) && r.text.includes('决定卡，12-23 18:20') && !r.text.includes('"target"'), 'Tests green, Chun Hee said yes, nothing newer is live: shows the preview and how to merge exactly this commit', r.text);
check(new RegExp(`commits/${LIVE}[^\\n]*= ${NEWEST} [^\\n]*&&[^\\n]*/merge `).test(r.text), 'The merge line first looks whether the live version is still the one it was tested with', r.text);
check(/NEXT.*item 6.*looked at.*since that yes.*\/merge /s.test(r.text), 'Before the merge line it asks whether all is done that the rules want, and whether that yes was for this version', r.text);
const more = { ...other, commits: [other.head.sha, OLD], head: { ...other.head, sha: OLD } }, not = { ...other, number: 10, title: 'Not in it', head: { ...other.head, sha: OLD } };
for (const [what, one] of [['', other], [', which went on since', more], [', which was closed without a merge', { ...more, state: 'closed' }]]) {
  r = await ask({ commits: [other.head.sha, HEAD], others: [one, not] });
  check(r.merge && new RegExp(`PR 9 \\(${one.state}\\), Another one, .*same commits.*yes has to be[^]*/merge `).test(r.text) && !/PR 10\b/.test(r.text), `It has commits of another pull request${what}: says so before the merge, they go live too`, r.text);
}
for (const yes of ['', ' ', []]) {
  r = await ask({ yes }); check(!r.ready && !r.merge && r.preview && /NEXT.*item 6.*looked at.*decision card/s.test(r.text), `Tests green, but no yes (${JSON.stringify(yes)}): no merge, the next step is to ask Chun Hee`, r.text);
}
for (const yes of ['<when and where they said it>', '--help', 'decision card', 'the card for PR 7', 'https://claude.ai/code/project/a1?over=task_7', '决定卡，<月-日> <时:分>']) {
  r = await ask({ yes }); check(!r.ready && !r.merge && r.text.includes(`«${yes}» does not say when`), `Tests green, but the words about the yes name no day or time (${yes}): no merge`, r.text);
}
for (const yes of ['决定卡，12-23', 'chat, 18:20', '12月23日的决定卡', '2026/12/23']) { r = await ask({ yes }); check(r.merge && r.text.includes(yes), `The words about the yes name a day or a time (${yes}): shows how to merge`, r.text); }
r = await ask({ yes: ['decision', 'card,', '12-23', '18:20'] }); check(r.merge && r.text.includes('decision card, 12-23 18:20'), 'The words about the yes came without quotes: all of them count', r.text);
const words = `chat, it's "go" $(id) \`id\` \\ !! 上线 https://claude.ai/code/project/a?b=c&d=task_7, 12-23 18:20`;
r = await ask({ yes: words.replace(', it', ',\n it') });
const inShell = execFileSync('sh', ['-c', `printf %s ${/commit_message=(.*) \|\| echo/.exec(r.text)?.[1]}`], { encoding: 'utf8' });
check(inShell === `Chun Hee said yes: ${words.replace("'", '’')}. Tests green.`, 'The words about the yes reach GitHub as they are, and do nothing in the shell', inShell);
r = await ask({ pr: { draft: true } });
check(!r.ready && !r.merge && r.preview && /NEXT.*ready_for_review/s.test(r.text), 'A draft: a preview is possible, the next step is to mark it ready, however green it is', r.text);
r = await ask({ behind: 3, trial: [OLD, HEAD] });
check(!r.ready && !r.merge && !r.preview && !r.waits && /\b3\b/.test(r.text) && /NEXT.*update-branch.*git pull --no-rebase\b/s.test(r.text), 'Something newer is live: that comes in first, however green it was, and before any preview', r.text);
r = await ask({ behind: 1, pr: { mergeable: null } });
check(!r.ready && !r.merge && !r.preview && !r.waits && /NEXT.*update-branch.*git merge/s.test(r.text), 'Something newer is live, and GitHub does not know whether it conflicts: names both ways, waits for nothing', r.text);
r = await ask({ pr: { mergeable: false }, behind: 3, trial: [OLD, HEAD] });
check(!r.ready && !r.merge && !r.preview && /NEXT.*git merge/s.test(r.text) && !r.text.includes('update-branch'), 'A conflict: no preview, no merge, the next step is to solve it by hand', r.text);

for (const [what, tested] of [['Never tested here', ''], ['Green here, but for another commit', OLD]]) {
  r = await ask({ tested }); check(!r.ready && !r.merge && r.preview && /NEXT.*node tests\/all\.mjs/s.test(r.text) && !/git pull(?! --no-rebase)/.test(r.text) && r.text.includes('git push') === !!tested, `${what}: a preview, no merge, and the next step is to run the tests${tested && ', or to push the one that was green'}`, r.text);
}

r = await ask({ pr: [{ mergeable: null }, { mergeable: null }, {}] }); check(r.ready && r.waits === 2, 'GitHub is still thinking about conflicts: waits for it', r.text);
r = await ask({ pr: [{ mergeable: null }, { mergeable: false }] }); check(!r.ready && !r.merge && !r.preview && /conflicts.*NEXT.*git merge/s.test(r.text), 'GitHub thinks about conflicts first, then finds one: says that, not to come back later', r.text);
r = await ask({ pr: { mergeable: null } }); check(!r.ready && !r.merge && !r.preview && /again/.test(r.text), 'GitHub never answers about conflicts: says so, promises nothing', r.text);
r = await ask({ trial: [OLD, HEAD] }); check(r.waits > 2 && !r.ready && !r.merge && !r.preview && /again/.test(r.text), 'GitHub has not merged the last commit on trial yet: waits for it, then no preview', r.text);

const merged = { merged: true, state: 'closed', merge_commit_sha: OLD }, undo = { ...other, title: '撤掉 #7：图片不见了' };
r = await ask({ pr: merged, others: [{ ...undo, title: '撤掉 #77' }, { ...undo, state: 'closed' }] });
check(!r.merge && r.text.includes(`"ref":"${LIVE}","sha":"${NEWEST}"`) && r.text.includes('"target":"production"') && r.text.includes('"idOrUrl":"chunhee-portfolio.vercel.app"'), 'Merged: the newest commit of the live branch goes online, also when others were merged since', r.text);
check(r.text.includes(`git revert -m 1 ${OLD}`) && !/PR 9\b/.test(r.text), 'Merged: names the command that takes exactly this merge back', r.text);
check(/next line[^\n]*:\n  create_deployment[^\n]*\n[^\n]*rollback[^\n]*ask Chun Hee[^\n]*yes[^\n]*request_promote[^\n]*[^:]\n/.test(r.text), 'Somebody went back to an older version at Vercel: putting a newer one online again is for Chun Hee to say', r.text);
for (const [what, more] of [["a stranger's copy", { head: { ...undo.head, repo: { full_name: 'stranger/Pot' } } }], ['another branch than the live one', { base: { ref: 'staging' } }]]) {
  r = await ask({ pr: merged, others: [{ ...undo, ...more }] }); check(r.text.includes(`git revert -m 1 ${OLD}`) && !/PR 9\b/.test(r.text), `Merged, and one that says it takes it back comes from or goes to ${what}: does not count`, r.text);
}
r = await ask({ pr: merged, commits: [other.head.sha, HEAD], others: [{ ...other, state: 'closed', merged_at: '2026-01-01T00:00:00Z' }] });
check(/git revert[^\n]*PR 9 \(merged\), Another one/.test(r.text), 'Merged, and another one came in with it: says that the way back takes both', r.text);
r = await ask({ pr: merged, commits: [other.head.sha, HEAD], others: [more, not] });
check(/git revert[^\n]*PR 9 \(open\), Another one/.test(r.text) && !/PR 10\b/.test(r.text), 'Merged, and it had commits of one that is still open: says that the way back takes them too', r.text);
r = await ask({ pr: merged, title: "Merge branch 'my-branch' into their-branch", commits: [TRIAL, MERGE, HEAD] });
check(r.text.includes(`git revert ${HEAD} ${TRIAL},`) && !r.text.includes('-m 1') && !r.text.includes(MERGE), 'It came in with another one, so no single commit holds it: takes back its own commits, the newest first', r.text);
for (const [what, more] of [['open', {}], ['merged', { state: 'closed', merged_at: '2026-01-01T00:00:00Z' }]]) {
  r = await ask({ pr: merged, others: [{ ...undo, ...more }] }); check(r.text.includes(`PR 9 (${what})`) && !r.text.includes('git revert'), `Merged, and a pull request that takes it back is ${what}: names that one instead`, r.text);
}
const later = { ...undo, state: 'closed', merged_at: '2026-01-01T00:00:00Z' };
r = await ask({ pr: merged, others: [{ ...later, number: 12, title: '撤掉 #11' }, { ...later, number: 11 }, { ...undo, state: 'closed' }] });
check(r.text.includes(`git revert -m 1 ${OLD}`) && !/PR 1[12]\b/.test(r.text), 'Merged, taken back, and that taken back again: it is live once more, so names the command', r.text);
r = await ask({ pr: merged, others: [{ ...undo, number: 12, title: '撤掉 #11' }, { ...later, number: 11 }] });
check(r.text.includes('PR 11 (merged)') && !r.text.includes('git revert'), 'Merged and taken back, and the one that brings it back is only open: names the one that took it back', r.text);
r = await ask({ pr: { ...merged, base: { ref: 'staging' } } }); check(!r.merge && !r.preview && !r.text.includes('"target"') && !r.text.includes('git revert') && /staging/.test(r.text), 'Merged into another branch than the live one: nothing to put online, nothing to take back', r.text);
r = await ask({ pr: { state: 'closed' } }); check(!r.merge && !r.preview && !r.text.includes('"target"') && /closed/i.test(r.text), 'Closed without a merge: nothing to do', r.text);
r = await ask({ pr: { base: { ref: 'staging' } } }); check(!r.ready && !r.merge && /staging/.test(r.text) && /cherry-pick/.test(r.text) && !/PATCH/.test(r.text), 'It goes into another branch than the live one: no merge, and only its own commits come along to the live one', r.text);
for (const repo of [{ full_name: 'stranger/Pot' }, null]) { r = await ask({ pr: { head: { ref: 'my-branch', sha: HEAD, repo } } }); check(!r.ready && !r.merge && !r.preview, `From ${repo ? "a stranger's copy" : 'a copy that is gone'}: no merge, no preview`, r.text); }

process.exit(bad ? 1 : 0);
