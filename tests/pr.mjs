// Checks scripts/pr.mjs against a pretend GitHub: at every stage of a pull request it must name the right next step, and the merge
// command may only show up when Chun Hee said yes and the tests were green here for exactly its last commit. Run: node tests/pr.mjs
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { stand } from '../scripts/pr.mjs';
let bad = 0;
const check = (ok, name, text = '') => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  — it said:\n' + text)); };

const LIVE = 'the-live-branch', NEWEST = 'a'.repeat(40), HEAD = 'b'.repeat(40), TRIAL = 'c'.repeat(40), OLD = 'd'.repeat(40), MERGE = 'e'.repeat(40), BEFORE = '9'.repeat(40), BACK = '7'.repeat(40);
const other = { number: 9, title: 'Another one', state: 'open', merged_at: null, base: { ref: LIVE }, head: { ref: 'their-branch', sha: 'f'.repeat(40), repo: { full_name: 'chunhee-work/Pot' } } };

const byHand = (n) => `Merge pull request #${n} from chunhee-work/their-branch\n\nSomething else`, silent = byHand(8), said = byHand(5).replace('Something else', 'Chun Hee said yes: the card, 12-21. Tests green.');

/** Pull request 7 on a pretend GitHub. `pr` may be a list: GitHub answers the first, then the second, … then the last again and again.
    `others` are the repository's newest pull requests (with `commits` where one has more than its last), `commits` those of number 7,
    `title` what the commit is called that merged it, `took` the commits of the live branch that it grew out of or took in: which one each shares with a pull request that was taken back, and whether it has that taking back, `notes` what its commits say, `word` what the newest commit of the live branch says, `before` what the merges
    before it say; `tree` is what the files are that would go live (those before the newest commit are called 'old-files');
    `tested` is the commit that tests/all.mjs found green on this machine, `yes` what the thread says about Chun Hee's yes. Both are
    there unless a check takes them away. */
async function ask({ pr = {}, behind = 0, trial = [NEWEST, HEAD], others = [], commits = [HEAD], took = {}, notes = '', title = 'Merge pull request #7 from chunhee-work/my-branch',
  word = 'Merge pull request #7\n\nChun Hee said yes: the card, 12-22 10:00. Tests green.', before = [said], tree = 'new-files', tested = HEAD, yes = '决定卡，12-23 18:20' } = {}) {
  const answers = [pr].flat(); let waits = 0;
  const said = await stand('7', async (path) => {
    if (path === '') return { default_branch: LIVE };
    const line = [NEWEST, BEFORE, 'older-1', 'older-2', 'older-3', 'older-4', 'older-5'], at = path === `/commits/${LIVE}` ? 0 : line.findIndex((sha) => path === `/commits/${sha}`);
    if (at >= 0) return { sha: line[at], parents: [{ sha: line[at + 1] }, {}], ...([word, ...before][at].copied && { parents: [{ sha: line[at + 1] }] }), commit: { message: [word, ...before][at].copied ?? [word, ...before][at], tree: { sha: at ? 'old-files' : 'live-files' } } };
    if (path === `/commits/${TRIAL}`) return { sha: TRIAL, parents: trial.map((sha) => ({ sha })), commit: { tree: { sha: tree } } };
    if (path === `/commits/${OLD}`) return { parents: title.endsWith('(#7)') ? [{}] : [{}, {}], commit: { message: title } };
    if (path === `/commits/${BACK}`) return { parents: [{}, {}], commit: { message: byHand(others.find((p) => p.merge_commit_sha === BACK).came ?? 12) } };
    if (path.startsWith('/pulls/7/commits') && Object.keys(took).length) return Object.keys(took).map((sha, i) => ({ sha: i ? MERGE : HEAD, parents: [...(i ? [{ sha: HEAD }] : []), { sha }], commit: { message: notes } }));
    const p = path.startsWith('/pulls/7/commits') ? { commits } : others.find((p) => path.startsWith(`/pulls/${p.number}/commits`));
    if (p) return (p.commits ?? [p.head.sha]).map((sha) => ({ sha, parents: sha === MERGE ? [{}, {}] : [{}] }));
    if (path === '/pulls/7') return { number: 7, title: 'T', state: 'open', draft: false, merged: false, mergeable: true, merge_commit_sha: TRIAL,
      base: { ref: LIVE }, head: { ref: 'my-branch', sha: HEAD, repo: { full_name: 'chunhee-work/Pot' } }, ...(answers.length > 1 ? answers.shift() : answers[0]) };
    if (path === `/compare/${LIVE}...${HEAD}`) return { behind_by: behind };
    const [, from, to] = /^\/compare\/(.+)\.\.\.(.+)$/.exec(path) ?? []; if (took[to]) return from === BACK ? { behind_by: took[to][1] ? 0 : 2 } : { merge_base_commit: { sha: took[to][0] } };
    if (path.startsWith('/pulls?state=all')) return others;
    throw new Error('asked for ' + path);
  }, async () => { waits++; }, { tested, yes });
  return { ...said, waits, merge: /pulls\/7\/merge\b/.test(said.text), preview: said.text.includes(`"ref":"my-branch","sha":"${TRIAL}"`) };
}

let r = await ask();
check(r.ready && r.merge && r.preview && r.text.includes('node tests/files.mjs') && r.text.includes(`sha=${HEAD}`) && r.text.includes('决定卡，12-23 18:20') && !r.text.includes('"target"'), 'Tests green, Chun Hee said yes, nothing newer is live: shows the preview and how to merge exactly this commit', r.text);
check(new RegExp(`commits/${LIVE}[^\\n]*= ${NEWEST} [^\\n]*&&[^\\n]*/merge `).test(r.text), 'The merge line first looks whether the live version is still the one it was tested with', r.text);
check(!r.text.includes('#8'), 'The last merge says when Chun Hee agreed to it: nothing to say about it', r.text);
r = await ask({ before: [byHand(6)] }); check(!/#[68]\b/.test(r.text), 'That yes was for what came before it as well', r.text);
r = await ask({ word: silent, before: [byHand(6), said, byHand(4)] });
check(/aaaaaaa «[^»]*#8 [^»]*», 9999999 «[^»]*#6 [^»]*»\. .*Chun Hee's yes[^]*\/merge /.test(r.text) && !/#[45]\b/.test(r.text), 'Two in a row without a word about a yes, and one that has it before them: names those two', r.text);
check(/#6 .*newer than .*get_deployment \{[^}]*"chunhee-portfolio\.vercel\.app"\}/.test(r.text), 'One of them may be live already: says how to see which', r.text);
r = await ask({ word: { copied: said } }); check(/#5 .*Chun Hee's yes/.test(r.text), 'The newest commit is a copy of a merge (cherry-pick), with the words of the old yes in it: that yes was for something else, so says so', r.text);
r = await ask({ word: silent, before: Array(6).fill(byHand(6)) }); check(/older-3 «[^»]*#6 [^»]*», and older ones\. /.test(r.text), 'Very many of them: names the newest, and does not hide that there are more', r.text);
for (const word of [silent, 'Pushed to the live branch by hand']) { const s = await ask({ word }); check(s.merge && s.text.includes(`«${word.split('\n')[0]}»`) && /Chun Hee's yes has to be for them too[^]*\/merge /.test(s.text), 'Something is on the live branch that nobody wrote a yes for, and it would go live with this one: says so before the merge line', s.text); }
check(/nothing left to ask Chun Hee[^\n]*Then make no new one[^\n]*serve\.mjs.*NEXT.*CLAUDE\.md.*looked at.*since that yes.*\/merge /s.test(r.text), 'Before the merge line it asks whether all is done that the rules want, and whether that yes was for this version', r.text);
const rules = readFileSync(new URL('../CLAUDE.md', import.meta.url), 'utf8');
check(['node tests/all.mjs', 'node scripts/pr.mjs <number>', 'decision card', 'It still counts when'].every((words) => rules.includes(words)), 'CLAUDE.md, where it sends people, is there: how to test, what comes next, and when a yes still counts', rules);
const more = { ...other, commits: [other.head.sha, OLD], head: { ...other.head, sha: OLD } }, not = { ...other, number: 10, title: 'Not in it', head: { ...other.head, sha: OLD } };
for (const [what, one] of [['', other], [', which went on since', more], [', which was closed without a merge', { ...more, state: 'closed' }]]) {
  r = await ask({ commits: [other.head.sha, HEAD], others: [one, not] });
  check(r.merge && new RegExp(`PR 9 \\(${one.state}\\), Another one, .*same commits.*yes has to be[^]*/merge `).test(r.text) && !/PR 10\b/.test(r.text), `It has commits of another pull request${what}: says so before the merge, they go live too`, r.text);
}
for (const yes of ['', ' ', []]) {
  r = await ask({ yes }); check(!r.ready && !r.merge && r.preview && /NEXT.*CLAUDE\.md.*looked at.*decision card/s.test(r.text), `Tests green, but no yes (${JSON.stringify(yes)}): no merge, the next step is to ask Chun Hee`, r.text);
}
for (const yes of ['<when and where they said it>', '--help', 'decision card', 'the card for PR 7', 'https://claude.ai/code/project/a1?over=task_7', '决定卡，<月-日> <时:分>', 'the card https://claude.ai/code/project/eac089ec-61-50/12-23', 'task 6150-50-7b', 'PR 7: 12 pictures', 'pictures 3 - 4', 'pictures 3-4', 'decision card, look 2/3']) {
  r = await ask({ yes }); check(!r.ready && !r.merge && new RegExp(`«${yes.replace(/[?.<>]/g, '\\$&')}» does not say when: add the day or the time, like [^\n]*No yes yet\\?[^\n]*decision card[^\n]*pr\\.mjs 7 "`).test(r.text), `Tests green, but the words about the yes name no day or time (${yes}): no merge`, r.text);
}
for (const yes of ['决定卡，12-23', 'chat, 18:20', '12月23日的决定卡', '2026/12/23', '决定卡，2026-12-23', '决定卡，12 月 23 日', '决定卡，18：20', '2026-12-23T18:20', 'https://claude.ai/code/project/a1, 12-23']) { r = await ask({ yes }); check(r.merge && r.text.includes(yes), `The words about the yes name a day or a time (${yes}): shows how to merge`, r.text); }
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
check(!r.ready && !r.merge && !r.preview && /NEXT.*git merge.*both sides stay/s.test(r.text) && !r.text.includes('update-branch'), 'A conflict: no preview, no merge, the next step is to solve it by hand, and nobody loses anything', r.text);

for (const [what, tested] of [['Never tested here', ''], ['Green here, but for another commit', OLD]]) {
  r = await ask({ tested }); check(!r.ready && !r.merge && r.preview && /NEXT.*node tests\/all\.mjs/s.test(r.text) && !/git pull(?! --no-rebase)/.test(r.text) && r.text.includes('git push') === !!tested, `${what}: a preview, no merge, and the next step is to run the tests${tested && ', or to push the one that was green'}`, r.text);
}

r = await ask({ tested: '', tree: 'old-files' });
check(r.ready && r.merge && !/Tests green|all\.mjs/.test(r.text) && /file for file[^]*said yes: [^\n]*file for file/.test(r.text), 'Never tested here, but what would go live is exactly the version before the last merge (it was taken back at once): needs no tests, and does not say they were green', r.text);
r = await ask({ tested: '', tree: 'old-files', word: silent, before: [said] }); check(r.merge && !/#[58]\b/.test(r.text), 'What is taken back had no written yes: that does not matter any more', r.text);
for (const word of [silent, undefined]) { r = await ask({ tested: '', tree: 'old-files', word, before: [byHand(6), said] }); check(!r.ready && !r.merge && /NEXT.*node tests\/all\.mjs/s.test(r.text), `It was taken back at once, but the version before it has no word about a yes, so nobody knows whether that was tested or ever live (the one taken back ${word ? 'has none either' : 'has one'}): needs the tests`, r.text); }
r = await ask({ tree: 'old-files', word: silent, before: [byHand(6), said] }); check(r.merge && !/#[58]\b/.test(r.text) && /#6 .*Chun Hee's yes/.test(r.text), 'The same with green tests: what is taken back does not go live, what was there before it does', r.text);
r = await ask({ tree: 'old-files', word: silent, before: [said] }); check(r.merge && !/#[58]\b/.test(r.text), 'It takes back what had no word about a yes, and the tests were run all the same: that one does not go live, so nothing to say', r.text);
r = await ask({ pr: { title: '撤掉 #6：图片不见了' }, word: silent, before: [byHand(6), said], others: [{ ...other, number: 6, state: 'closed', merged_at: '2026-01-01T00:00:00Z', merge_commit_sha: BEFORE }] });
check(r.merge && /#8 .*Chun Hee's yes/.test(r.text) && !/from chunhee-work.*#6 /.test(r.text) && !r.text.includes('9999999'), 'It takes back one from before the last merge, and neither has a word about a yes: only the last one goes live with it', r.text);
r = await ask({ tested: '', tree: 'old-files', yes: '' }); check(!r.ready && !r.merge && /decision card/.test(r.text), 'The same without a yes: no merge', r.text);

r = await ask({ pr: [{ mergeable: null }, { mergeable: null }, {}] }); check(r.ready && r.waits === 2, 'GitHub is still thinking about conflicts: waits for it', r.text);
r = await ask({ pr: [{ mergeable: null }, { mergeable: false }] }); check(!r.ready && !r.merge && !r.preview && /conflicts.*NEXT.*git merge/s.test(r.text), 'GitHub thinks about conflicts first, then finds one: says that, not to come back later', r.text);
r = await ask({ pr: { mergeable: null } }); check(!r.ready && !r.merge && !r.preview && /again/.test(r.text), 'GitHub never answers about conflicts: says so, promises nothing', r.text);
for (const [what, trial] of [['with the newest of the live version', [OLD, HEAD]], ['with the last commit of the branch', [NEWEST, OLD]]]) { r = await ask({ trial }); check(r.waits > 2 && !r.ready && !r.merge && !r.preview && /again/.test(r.text), `GitHub's merge on trial is not one ${what} yet: waits for it, then no preview`, r.text); }

const onlineNow = (text) => { const line = /create_deployment (.*"target":"production".*)/.exec(text); return line && JSON.parse(line[1]); };
const merged = { merged: true, merged_at: '2026-01-01T00:00:00Z', state: 'closed', merge_commit_sha: OLD }, undo = { ...other, title: '撤掉 #7：图片不见了' };
r = await ask({ pr: merged, others: [{ ...undo, title: '撤掉 #77' }, { ...undo, state: 'closed' }] });
check(!r.merge && onlineNow(r.text)?.requestBody.gitSource.sha === NEWEST && r.text.includes('"idOrUrl":"chunhee-portfolio.vercel.app"') && !r.text.includes('files.mjs'), 'Merged: the newest commit of the live branch goes online, also when others were merged since', r.text);
// the lock: Vercel runs this line of vercel.json before every deployment, and stops when it ends well
const LOCK = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).ignoreCommand;
const refused = (VERCEL_ENV, VERCEL_GIT_COMMIT_REF) => { const s = spawnSync('sh', ['-c', LOCK], { env: { PATH: process.env.PATH, VERCEL_ENV, VERCEL_GIT_COMMIT_REF }, encoding: 'utf8' }); return s.status === 0 ? s.stdout : ''; };
check(!refused('production', onlineNow(r.text)?.requestBody.gitSource.ref), 'Vercel lets that go live', LOCK);
for (const ref of [LIVE, 'claude/chun-hee-portfolio-8ptzy9', 'main', '']) check(/scripts\/pr\.mjs/.test(refused('production', ref)), `Vercel refuses to put online what comes without a word about the yes (${ref || 'nothing'}), and says what helps`, LOCK);
for (const ref of [LIVE, 'my-branch']) check(!refused('preview', ref), `Vercel makes every preview (${ref})`, LOCK);
for (const [what, now, how] of [['still no word about it', { yes: '', tested: NEWEST }, /decision card/], ['a yes without a day or a time', { yes: 'the card', tested: NEWEST }, /does not say when/], ['a yes, but the tests were not green here for it', { tested: HEAD }, /FETCH_HEAD && node tests\/all\.mjs/]]) {
  const s = await ask({ pr: merged, word: silent, ...now }); check(!onlineNow(s.text) && how.test(s.text) && s.text.includes('all.mjs') === (now.tested !== NEWEST) && s.text.includes('git revert'), `Merged by hand, so nobody wrote down the tests and the yes, and now ${what}: does not show how to put it online`, s.text);
}
{ const s = await ask({ pr: merged, word: silent }); check(/#8 [^\n]*Test it: [^\n]*Red\? [^\n]*scripts\/pr\.mjs <[^>]*> shows what takes/.test(s.text), 'Somebody merged by hand after it, and the tests are red: that need not be this one, so it says where the way back for the other is', s.text); }
{ const s = await ask({ pr: merged, word: silent, before: [byHand(6), said], yes: '' }); check(/#8 .*#6 .*decision card, about all that is newer than the live one/.test(s.text) && !/#5\b/.test(s.text), 'Merged by hand, and the one before it too: names both, they go online together', s.text); }
{ const s = await ask({ pr: merged, word: silent, tested: NEWEST }); check(onlineNow(s.text)?.requestBody.gitSource.sha === NEWEST, 'Merged by hand, and now the tests are green for it and it is said when Chun Hee said yes: goes online', s.text); }
{ const s = await ask({ pr: merged, word: silent, before: [byHand(6), said], tested: NEWEST }); check(onlineNow(s.text) && /#8 .*#6 .*yes for all of them[^]*create_deployment/.test(s.text) && !/#5\b/.test(s.text), 'The same, and the one before it was merged by hand too: names both before it shows how to put them online', s.text); }
check(r.text.includes(`git revert -m 1 ${OLD}`) && !/PR 9\b/.test(r.text), 'Merged: names the command that takes exactly this merge back', r.text);
check(/git switch -c claude\/undo-7-aaaaaaa /.test(r.text), 'The branch for that has a new name after every merge, so it works a second time too', r.text);
{ const s = await ask({ pr: merged, title: 'T (#7)' }); check(s.text.includes(`git revert ${OLD},`), 'Merged as one commit (squash): takes back that one', s.text); }
check(/next line[^\n]*:\n  create_deployment[^\n]*\n[^\n]*rollback[^\n]*ask Chun Hee[^\n]*yes[^\n]*request_promote[^\n]*[^:]\n/.test(r.text), 'Somebody went back to an older version at Vercel: putting a newer one online again is for Chun Hee to say', r.text);
// PR 9 was merged and taken back by PR 12. A branch that had commits of 9 before that loses them when the live version comes in
const THEIRS = other.head.sha, back9 = { ...undo, number: 12, state: 'closed', merged_at: '2026-01-01T00:00:00Z', title: '撤掉 #9', merge_commit_sha: BACK, head: { ...undo.head, sha: '8'.repeat(40) } }, was = { ...other, state: 'closed', merged_at: '2026-01-01T00:00:00Z', commits: [MERGE, THEIRS, TRIAL], head: { ...other.head, sha: TRIAL } };
for (const [what, more] of [['', { took: { [OLD]: [TRIAL] } }], [', and it conflicts', { took: { [OLD]: [TRIAL] }, pr: { mergeable: false } }], [', and the live version came in already', { took: { [OLD]: [TRIAL], [NEWEST]: [TRIAL, true] }, behind: 0 }], [', a part of it', { took: { [OLD]: [THEIRS] } }]]) {
  r = await ask({ behind: 3, others: [back9, was], ...more });
  check(new RegExp(`PR 9 \\(merged\\), Another one, was taken back by PR 12\\b[^\\n]*this branch[^\\n]*look first[^\\n]*git revert -m 1 ${BACK} [^\\n]*git cherry-pick`).test(r.text) && r.text.split('was taken back').length === 2, `Its branch had what was taken back${what}: says that it goes out of the branch without a conflict, and what brings it back`, r.text);
}
for (const [what, more] of [['that its branch never had', { took: { [OLD]: ['older'] } }], ['that its branch never had, and the live version came in since', { took: { [OLD]: ['older'], [NEWEST]: [TRIAL, true] } }], ['before its branch was made', { took: { [NEWEST]: [TRIAL, true] } }], ['and its branch put it back already', { took: { [OLD]: [TRIAL], [NEWEST]: [TRIAL, true] }, notes: `Revert "撤掉 #9"\n\nThis reverts commit ${BACK}, reversing changes` }]]) {
  r = await ask({ behind: 3, others: [back9, was], ...more }); check(!/PR (9|12)\b/.test(r.text), `Something was taken back ${what}: nothing to say`, r.text);
}
r = await ask({ behind: 3, others: [{ ...back9, number: 13, title: '撤掉 #12' }, back9, was], took: { [OLD]: [TRIAL] } }); check(!/PR 9\b/.test(r.text), 'It was taken back and brought back: nothing to say', r.text);
r = await ask({ behind: 3, others: [{ ...back9, number: 13, title: '撤掉 #12' }, back9, was], took: { [OLD]: [back9.head.sha] } }); check(!/PR (9|12)\b/.test(r.text), 'The same, and its branch was made while it was gone: nothing to say, or somebody would take it out again', r.text);
r = await ask({ behind: 3, others: [{ ...back9, came: 14 }, was], took: { [OLD]: [TRIAL] } }); check(/PR 9 \(merged\)[^\n]*git cherry-pick/.test(r.text) && !r.text.includes('git revert'), 'What took it back came in with another one, so no single commit holds it: only names the way that touches nothing else', r.text);
r = await ask({ pr: { ...merged, head: { ref: 'my-branch', sha: TRIAL, repo: { full_name: 'chunhee-work/Pot' } } }, others: [back9, was] });
check(/PR 12 \(merged\) takes it back/.test(r.text) && !r.text.includes('git revert'), 'Merged with another one, and that one was taken back: says that this one is gone too', r.text);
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
