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
    `title` what the commit is called that merged it, `from` the commit that its first one was made on, then those it took in later,
    `notes` what its commits say, `word` what the newest commit of the live branch says, `before` what the merges before it say; `tree` is what the files are that would go live (those before the newest commit are called 'old-files');
    `files` is what it changes; `tested` is the commit that tests/all.mjs found green in this folder, `yes` what the thread says about
    Chun Hee's yes. Both are there unless a check takes them away. */
async function ask({ pr = {}, behind = 0, trial = [NEWEST, HEAD], others = [], commits = [HEAD], from = [], notes = '', title = 'Merge pull request #7 from chunhee-work/my-branch',
  word = 'Merge pull request #7\n\nChun Hee said yes: the card, 12-22 10:00. Tests green.', before = [said], tree = 'new-files', files = [], tested = HEAD, yes = '决定卡，12-23 18:20' } = {}) {
  const answers = [pr].flat(); let waits = 0;
  const said = await stand('7', async (path) => {
    if (path === '') return { default_branch: LIVE };
    const line = [NEWEST, BEFORE, 'older-1', 'older-2', 'older-3', 'older-4', 'older-5'], at = path === `/commits/${LIVE}` ? 0 : line.findIndex((sha) => path === `/commits/${sha}`);
    if (at >= 0) return { sha: line[at], parents: [{ sha: line[at + 1] }, {}], ...([word, ...before][at].copied && { parents: [{ sha: line[at + 1] }] }), commit: { message: [word, ...before][at].copied ?? [word, ...before][at], tree: { sha: at ? 'old-files' : 'live-files' } } };
    if (path === `/commits/${TRIAL}`) return { sha: TRIAL, parents: trial.map((sha) => ({ sha })), commit: { tree: { sha: tree } } };
    if (path === `/commits/${OLD}`) return { parents: title.endsWith('(#7)') ? [{}] : [{}, {}], commit: { message: title } };
    if (path.startsWith('/pulls/7/commits') && from.length) return from.map((sha, i) => ({ sha: i ? MERGE : HEAD, parents: [...(i ? [{ sha: HEAD }] : []), { sha }], commit: { message: notes } }));
    const p = path.startsWith('/pulls/7/commits') ? { commits } : others.find((p) => path.startsWith(`/pulls/${p.number}/commits`));
    if (p) return (p.commits ?? [p.head.sha]).map((sha) => ({ sha, parents: sha === MERGE ? [{}, {}] : [{}] }));
    if (path === '/pulls/7') return { number: 7, title: 'T', state: 'open', draft: false, merged: false, mergeable: true, merge_commit_sha: TRIAL,
      base: { ref: LIVE }, head: { ref: 'my-branch', sha: HEAD, repo: { full_name: 'chunhee-work/Pot' } }, ...(answers.length > 1 ? answers.shift() : answers[0]) };
    if (path === `/compare/${LIVE}...${HEAD}`) return { behind_by: behind };
    if (path.startsWith('/pulls?state=all')) return others;
    const page = /^\/pulls\/7\/files\?per_page=100&page=(\d+)$/.exec(path)?.[1];
    if (page) return files.slice((page - 1) * 100, page * 100);
    throw new Error('asked for ' + path);
  }, async () => { waits++; }, { tested, yes });
  return { ...said, waits, merge: /pulls\/7\/merge\b/.test(said.text), preview: said.text.includes(`"ref":"my-branch","sha":"${TRIAL}"`) };
}

let r = await ask();
check(r.ready && r.merge && !r.text.includes('create_deployment') && r.text.includes(`sha=${HEAD}`) && r.text.includes('决定卡，12-23 18:20'), 'Tests green, Chun Hee said yes, nothing newer is live: shows how to merge exactly this commit, and no new preview: Chun Hee has seen one', r.text);
check(new RegExp(`commits/${LIVE}[^\\n]*= ${NEWEST} [^\\n]*&&[^\\n]*/merge `).test(r.text), 'The merge line first looks whether the live version is still the one it was tested with', r.text);
check(!r.text.includes('#8'), 'The last merge says when Chun Hee agreed to it: nothing to say about it', r.text);
r = await ask({ before: [byHand(6)] }); check(!/#[68]\b/.test(r.text), 'That yes was for what came before it as well', r.text);
r = await ask({ word: silent, before: [byHand(6), said, byHand(4)] });
check(/aaaaaaa «[^»]*#8 [^»]*», 9999999 «[^»]*#6 [^»]*»\. .*Chun Hee's yes[^]*\/merge /.test(r.text) && !/#[45]\b/.test(r.text), 'Two in a row without a word about a yes, and one that has it before them: names those two', r.text);
check(/#6 .*newer than .*get_deployment \{[^}]*"chunhee-portfolio\.vercel\.app"\}/.test(r.text), 'One of them may be live already: says how to see which', r.text);
r = await ask({ word: { copied: said } }); check(/#5 .*Chun Hee's yes/.test(r.text), 'The newest commit is a copy of a merge (cherry-pick), with the words of the old yes in it: that yes was for something else, so says so', r.text);
r = await ask({ word: silent, before: Array(6).fill(byHand(6)) }); check(/older-3 «[^»]*#6 [^»]*», and older ones\. /.test(r.text), 'Very many of them: names the newest, and does not hide that there are more', r.text);
for (const word of [silent, 'Pushed to the live branch by hand']) { const s = await ask({ word }); check(s.merge && s.text.includes(`«${word.split('\n')[0]}»`) && /Chun Hee's yes has to be for them too[^]*\/merge /.test(s.text), 'Something is on the live branch that nobody wrote a yes for, and it would go live with this one: says so before the merge line', s.text); }
r = await ask(); check(/NEXT: is that yes for another pull request, did anything but the live version or a test change since you asked, does your change look different now, or does it undo what went live since\? Then ask again\. Else merge with the next line, [^\n]*:\n[^\n]*\/merge /.test(r.text), 'Before the merge line it asks whether that yes was for what would go live now', r.text);
const rules = readFileSync(new URL('../CLAUDE.md', import.meta.url), 'utf8');
check(['\n3. **Look at it yourself**', '\n4. **Test it**: first superpowers-interrogate', 'node tests/all.mjs', 'node scripts/pr.mjs <number>', 'decision card', 'It still counts when'].every((words) => rules.includes(words)), 'CLAUDE.md, where it sends people, is there: what comes before the tests, how to test, what comes next, and when a yes still counts', rules);
const more = { ...other, commits: [other.head.sha, OLD], head: { ...other.head, sha: OLD } }, not = { ...other, number: 10, title: 'Not in it', head: { ...other.head, sha: OLD } };
for (const [what, one] of [['', other], [', which went on since', more], [', which was closed without a merge', { ...more, state: 'closed' }]]) {
  r = await ask({ commits: [other.head.sha, HEAD], others: [one, not] });
  check(r.merge && new RegExp(`PR 9 \\(${one.state}\\) «Another one» has some of the same commits\\. Those that are not yours .*yes has to be[^]*/merge `).test(r.text) && !/PR 10\b/.test(r.text), `It has commits of another pull request${what}: says so before the merge, they go live too`, r.text);
}
for (const yes of ['', ' ', []]) {
  r = await ask({ yes }); check(!r.ready && !r.merge && r.preview && !r.text.includes('"target"') && /for the sha below\?[^\n]*403[^\n]*:\n  create_deployment[^\n]*\n[^\n]*Open the changed pages at that url[^\n]*\nNEXT: is all done [^\n]*CLAUDE\.md[^\n]*decision card, unless a yes for this pull request still counts\.[^\n]*"<when and where they said it, and if also for taking it back>"[^\n]*$/.test(r.text) && !/alias|files\.mjs/.test(r.text), `Tests green, but no yes (${JSON.stringify(yes)}): no merge, shows how to make a preview, and the next step is to ask Chun Hee`, r.text);
}
for (const how of [{}, { pr: { draft: true } }, { pr: { title: '撤掉 #6：图片不见了' } }]) for (const name of ['vercel.json', '.vercelignore']) { r = await ask({ yes: '', ...how, files: [{ status: 'modified', filename: name }] }); check(r.preview && /READY\. [^\n]*node tests\/files\.mjs https:\/\/<that url>/.test(r.text), `It changes which files are online (${name}, ${JSON.stringify(how)}): says how to look at that in the preview`, r.text); }
for (const yes of ['<when and where they said it>', '--help', 'decision card', 'the card for PR 7', 'https://claude.ai/code/project/a1?over=task_7', '决定卡，<月-日> <时:分>', 'the card https://claude.ai/code/project/eac089ec-61-50/12-23', 'task 6150-50-7b', 'PR 7: 12 pictures', 'pictures 3 - 4', 'pictures 3-4', 'decision card, look 2/3']) {
  r = await ask({ yes }); check(!r.ready && !r.merge && !r.preview && new RegExp(`NEXT: «${yes.replace(/[?.<>]/g, '\\$&')}» does not say when: add the day or the time, like [^\n]*No yes yet\\? [^\n]*node scripts/pr\\.mjs 7 without [^\n]*$`).test(r.text), `Tests green, but the words about the yes name no day or time (${yes}): no merge`, r.text);
}
for (const yes of ['决定卡，12-23', 'chat, 18:20', '12月23日的决定卡', '2026/12/23', '决定卡，2026-12-23', '决定卡，12 月 23 日', '决定卡，18：20', '2026-12-23T18:20', 'https://claude.ai/code/project/a1, 12-23']) { r = await ask({ yes }); check(r.merge && r.text.includes(yes), `The words about the yes name a day or a time (${yes}): shows how to merge`, r.text); }
r = await ask({ yes: ['decision', 'card,', '12-23', '18:20'] }); check(r.merge && r.text.includes('decision card, 12-23 18:20'), 'The words about the yes came without quotes: all of them count', r.text);
const words = `chat, it's "go" $(id) \`id\` \\ !! 上线 https://claude.ai/code/project/a?b=c&d=task_7, 12-23 18:20`;
r = await ask({ yes: words.replace(', it', ',\n it') });
const inShell = execFileSync('sh', ['-c', `printf %s ${/commit_message=(.*) \|\| echo/.exec(r.text)?.[1]}`], { encoding: 'utf8' });
check(inShell === `Chun Hee said yes: ${words.replace("'", '’')}. Tests green.`, 'The words about the yes reach GitHub as they are, and do nothing in the shell', inShell);
r = await ask({ pr: { draft: true } });
check(!r.ready && !r.merge && r.preview && /NEXT.*ready_for_review/s.test(r.text), 'A draft: a preview is possible, the next step is to mark it ready, however green it is', r.text);
for (const mergeable of [true, null, false]) {
  r = await ask({ pr: { mergeable }, behind: 3, trial: [OLD, HEAD] });
  check(!r.ready && !r.merge && !r.preview && !r.waits && /\b3\b/.test(r.text) && /NEXT: on my-branch, [^\n]*the-live-branch\) && git merge FETCH_HEAD\. Conflicts\? [^\n]*both sides stay \(they cannot\? Ask Chun Hee\)[^\n]*[Pp]ush/.test(r.text), `Something newer is live, and GitHub says ${mergeable === null ? 'nothing yet about conflicts' : mergeable ? 'it fits' : 'it conflicts'}: that comes in first, however green it was and before any preview, and nobody loses anything`, r.text);
}
const files = (...some) => some.map(([status, filename]) => ({ status, filename }));
r = await ask({ yes: '', files: files(['modified', 'about.html'], ['added', 'assets/new.png'], ['removed', 'assets/gone.png'], ['renamed', 'assets/b.png'], ['modified', 'tests/assets/c.png']) }); check(!/for a year/.test(r.text), 'No file in assets/ is another one now under the name it had: nothing to say', r.text);
for (const how of [{ yes: '' }, { tested: '' }, { pr: { draft: true } }, {}]) {
  r = await ask({ ...how, files: [...files(['modified', 'assets/a.png']), ...Array(120).fill(files(['added', 'assets/new.png'])[0]), ...files(['modified', 'assets/films/b.mp4'])] });
  check(!r.ready && !r.merge && !r.preview && /assets\/a\.png, assets\/films\/b\.mp4: [^\n]*for a year[^\n]*\nNEXT: [^\n]*new name, push, [^\n]*pr\.mjs 7 again$/.test(r.text) && !/new\.png/.test(r.text), `A file in assets/ is another one now, but has the name it had (${JSON.stringify(how)}): whoever was here before would go on seeing the old one, so that comes first, before the tests and before Chun Hee sees it`, r.text);
}
for (const how of [{ pr: { title: '撤掉 #6：图片不见了' } }, { tree: 'old-files', tested: '' }]) { r = await ask({ ...how, files: files(['modified', 'assets/a.png']) }); check(r.merge && !/for a year/.test(r.text), `The same in one that takes something back (${how.tree ? 'the files say so' : 'its title says so'}): that is urgent, and the old name is what it was`, r.text); }
for (const [what, how] of [['the yes has to be for commits of another one too', { commits: [other.head.sha, HEAD], others: [other] }], ['the yes has to be for what somebody merged without a word too', { word: silent }]]) for (const yes of ['', undefined]) {
  r = await ask({ ...how, yes }); check(r.merge === (yes !== '') && /\nNEXT: what stands above comes first\. Then: (is all done|is that yes)/.test(r.text), `Tests green, ${yes === '' ? 'no yes yet' : 'Chun Hee said yes'}, and ${what}: whoever reads only what is next is sent there`, r.text);
}
for (const yes of ['', undefined]) { r = await ask({ yes }); check(!/stands above/.test(r.text), 'Nothing of that: does not send anybody anywhere', r.text); }

for (const [what, tested] of [['Never tested here', ''], ['Green here, but for another commit', OLD]]) {
  r = await ask({ tested }); check(!r.ready && !r.merge && !r.preview && /NEXT: [^\n]*all done that CLAUDE\.md wants before the tests\? That first\.[^\n]*on my-branch[^\n]*node tests\/all\.mjs \([^)]*change nothing here meanwhile\)/.test(r.text) && !/git pull(?! --no-rebase)/.test(r.text) && r.text.includes('git push') === !!tested, `${what}: no merge and no preview yet, the next step is what CLAUDE.md wants first, then to run the tests${tested && ', or to push the one that was green'}`, r.text);
}

r = await ask({ tested: '', tree: 'old-files' });
check(r.ready && r.merge && !/Tests green|all\.mjs|create_deployment|CLAUDE\.md|changed page/.test(r.text) && /file for file[^]*said yes: [^\n]*file for file/.test(r.text), 'Never tested here, but what would go live is exactly the version before the last merge (it was taken back at once): needs no tests, no preview and nothing else first, and does not say the tests were green', r.text);
r = await ask({ tested: '', tree: 'old-files', word: silent, before: [said] }); check(r.merge && !/#[58]\b/.test(r.text), 'What is taken back had no written yes: that does not matter any more', r.text);
for (const word of [silent, undefined]) { r = await ask({ tested: '', tree: 'old-files', word, before: [byHand(6), said] }); check(!r.ready && !r.merge && /NEXT.*node tests\/all\.mjs/s.test(r.text), `It was taken back at once, but the version before it has no word about a yes, so nobody knows whether that was tested or ever live (the one taken back ${word ? 'has none either' : 'has one'}): needs the tests`, r.text); }
r = await ask({ tree: 'old-files', word: silent, before: [byHand(6), said] }); check(r.merge && !/#[58]\b/.test(r.text) && /#6 .*Chun Hee's yes/.test(r.text), 'The same with green tests: what is taken back does not go live, what was there before it does', r.text);
r = await ask({ tree: 'old-files', word: silent, before: [said] }); check(r.merge && !/#[58]\b/.test(r.text), 'It takes back what had no word about a yes, and the tests were run all the same: that one does not go live, so nothing to say', r.text);
r = await ask({ pr: { title: '撤掉 #6：图片不见了' }, word: silent, before: [byHand(6), said], others: [{ ...other, number: 6, state: 'closed', merged_at: '2026-01-01T00:00:00Z', merge_commit_sha: BEFORE }] });
check(r.merge && /#8 .*Chun Hee's yes/.test(r.text) && !/from chunhee-work.*#6 /.test(r.text) && !r.text.includes('9999999'), 'It takes back one from before the last merge, and neither has a word about a yes: only the last one goes live with it', r.text);
const six = { ...other, number: 6, state: 'closed', merged_at: '2026-01-01T00:00:00Z', merge_commit_sha: BEFORE };
for (const [what, one, tree] of [['It takes back one from before the last merge', six], ['It takes back the last merge, and the tests were run all the same', { ...six, merge_commit_sha: NEWEST }, 'old-files']]) {
  const how = { pr: { title: '撤掉 #6：图片不见了' }, others: [one], tree };
  r = await ask(how); check(r.merge && /\nNEXT: does it do more than take #6 back\? Then ask again\. Else merge with the next line, [^\n]*:\n[^\n]*Tests green\.[^\n]*$/.test(r.text), `${what}: a page has to look different then, so it only asks whether it does more than that`, r.text);
  r = await ask({ ...how, yes: '' }); check(!r.merge && r.preview && /\nNEXT: ask Chun Hee with a decision card whether to take it back, unless they asked for that, or their yes for what broke was for this too\. [^\n]*"<when and where they said it>"/.test(r.text), `${what}, and no yes: Chun Hee may have asked for it, or it was on the card of what broke`, r.text);
  r = await ask({ ...how, tested: OLD, tree: 'new-files' }); check(!r.merge && /NEXT: [^\n]*node tests\/all\.mjs/.test(r.text), `${what}, and something else with it, not tested: needs the tests`, r.text);
}
r = await ask({ tested: '', tree: 'old-files', yes: '' }); check(!r.ready && !r.merge && !/create_deployment|CLAUDE\.md/.test(r.text) && /NEXT: ask Chun Hee with a decision card[^\n]*unless they asked for that, or [^\n]*pr\.mjs 7 "/.test(r.text), 'The same without a yes: no merge, but Chun Hee may have asked for it, or it was on the card of what broke', r.text);

r = await ask({ pr: [{ merge_commit_sha: null }, { merge_commit_sha: null }, {}] }); check(r.ready && r.waits === 2, 'GitHub has not merged it on trial yet: waits for it', r.text);
r = await ask({ pr: { merge_commit_sha: null } }); check(!r.ready && !r.merge && !r.preview && /again in a minute/.test(r.text), 'GitHub never does: says so, promises nothing', r.text);
for (const [what, trial] of [['with the newest of the live version', [OLD, HEAD]], ['with the last commit of the branch', [NEWEST, OLD]]]) { r = await ask({ trial }); check(r.waits > 2 && !r.ready && !r.merge && !r.preview && /again/.test(r.text), `GitHub's merge on trial is not one ${what} yet: waits for it, then no preview`, r.text); }

const onlineNow = (text) => { const line = /create_deployment (.*"target":"production".*)/.exec(text); return line && JSON.parse(line[1]); };
const merged = { merged: true, merged_at: '2026-01-01T00:00:00Z', state: 'closed', merge_commit_sha: OLD }, undo = { ...other, title: '撤掉 #7：图片不见了' };
r = await ask({ pr: merged, others: [{ ...undo, title: '撤掉 #77' }, { ...undo, state: 'closed' }] });
check(!r.merge && onlineNow(r.text)?.requestBody.gitSource.sha === NEWEST && /NEXT: [^\n]*403[^\n]*"idOrUrl":"chunhee-portfolio\.vercel\.app"/.test(r.text) && !r.text.includes('files.mjs'), 'Merged: the newest commit of the live branch goes online, also when others were merged since', r.text);
// the lock: Vercel runs this line of vercel.json before every deployment, and stops when it ends well
const LOCK = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).ignoreCommand;
const refused = (VERCEL_ENV, VERCEL_GIT_COMMIT_REF) => { const s = spawnSync('sh', ['-c', LOCK], { env: { PATH: process.env.PATH, VERCEL_ENV, VERCEL_GIT_COMMIT_REF }, encoding: 'utf8' }); return s.status === 0 ? s.stdout : ''; };
check(!refused('production', onlineNow(r.text)?.requestBody.gitSource.ref), 'Vercel lets that go live', LOCK);
for (const ref of [LIVE, 'claude/chun-hee-portfolio-8ptzy9', 'main', '']) check(/scripts\/pr\.mjs/.test(refused('production', ref)), `Vercel refuses to put online what comes without a word about the yes (${ref || 'nothing'}), and says what helps`, LOCK);
for (const ref of [LIVE, 'my-branch']) check(!refused('preview', ref), `Vercel makes every preview (${ref})`, LOCK);
for (const [what, now, how] of [['still no word about it', { yes: '', tested: NEWEST }, /No yes for it yet\? Ask Chun Hee with a decision card/], ['a yes without a day or a time', { yes: 'the card', tested: NEWEST }, /does not say when/], ['a yes, but the tests were not green here for it', { tested: HEAD }, /FETCH_HEAD && node tests\/all\.mjs/]]) {
  const s = await ask({ pr: merged, word: silent, ...now }); check(!onlineNow(s.text) && how.test(s.text) && s.text.includes('all.mjs') === (now.tested !== NEWEST) && s.text.includes('git revert'), `Merged by hand, so nobody wrote down the tests and the yes, and now ${what}: does not show how to put it online`, s.text);
}
{ const s = await ask({ pr: merged, word: silent }); check(/#8 [^\n]*Test it: [^\n]*Red\? [^\n]*scripts\/pr\.mjs <[^>]*> shows what takes/.test(s.text), 'Somebody merged by hand after it, and the tests are red: that need not be this one, so it says where the way back for the other is', s.text); }
{ const s = await ask({ pr: merged, word: silent, before: [byHand(6), said], yes: '' }); check(/#8 .*#6 .*No yes for it yet\? .*decision card, about all that is newer than the live one/.test(s.text) && !/#5\b/.test(s.text), 'Merged by hand, and the one before it too: names both, they go online together', s.text); }
{ const s = await ask({ pr: merged, word: silent, tested: NEWEST }); check(onlineNow(s.text)?.requestBody.gitSource.sha === NEWEST, 'Merged by hand, and now the tests are green for it and it is said when Chun Hee said yes: goes online', s.text); }
{ const s = await ask({ pr: merged, word: silent, before: [byHand(6), said], tested: NEWEST }); check(onlineNow(s.text) && /#8 .*#6 .*yes for all of them[^]*create_deployment/.test(s.text) && !/#5\b/.test(s.text), 'The same, and the one before it was merged by hand too: names both before it shows how to put them online', s.text); }
check(new RegExp(`\\n[^\\n]*yes \\(broken\\? The yes in its merge commit [^\\n]*git revert -m 1 ${OLD}, push, [^\\n]*«撤掉 #7»[^\\n]*node scripts/pr\\.mjs <[^>]*> "<[^>]*>"$`).test(r.text) && !/PR 9\b/.test(r.text), 'Merged: the last line names the command that takes exactly this merge back, whose yes that needs, and where it goes on', r.text);
check(/git switch -c claude\/undo-7-aaaaaaa /.test(r.text), 'The branch for that has a new name after every merge, so it works a second time too', r.text);
check(/\nThe same commit\? Open the changed pages there yourself, one after the other \(403[^\n]*[Ww]ait[^\n]*look again before you call it broken\)/.test(r.text), 'Vercel answers 403 for some minutes when somebody asks for a lot at once: says so where it is easily taken for broken', r.text);
{ const s = await ask({ pr: { ...merged, title: '撤掉 #6：图片不见了' }, others: [six] }); check(new RegExp(`\\nWhat it took back is wanted again\\? That is new work: [^\\n]*git revert -m 1 ${OLD}, the repair on top [^\\n]*git cherry-pick[^\\n]*«撤掉 #7», then CLAUDE\\.md from step 3 on, with a new yes$`).test(s.text) && !/merge commit may|"<when/.test(s.text), 'Merged, and it took something back: to put that there again is new work, and no card has a yes for it already', s.text);
  check(/\nStill broken\? [^\n]*node scripts\/pr\.mjs <[^>]*> shows what takes that one back/.test(s.text) && !/Still broken/.test(r.text), 'Merged, it took something back, and the site is broken all the same: then it was another one, and says where the way back for that is', s.text); }
{ const s = await ask({ pr: merged, title: 'T (#7)' }); check(s.text.includes(`git revert ${OLD},`), 'Merged as one commit (squash): takes back that one', s.text); }
check(/next line, exactly as it is[^\n]*:\n  create_deployment[^\n]*\n[^\n]*rollback[^\n]*ask Chun Hee[^\n]*yes[^\n]*request_promote[^\n]*[^:]\n/.test(r.text), 'Somebody went back to an older version at Vercel: putting a newer one online again is for Chun Hee to say', r.text);
// PR 9 was merged and taken back by PR 12. Who goes on in the branch of 9 loses all of it when the live version comes in
const THEIRS = other.head.sha, back9 = { ...undo, number: 12, state: 'closed', merged_at: '2026-01-01T00:00:00Z', title: '撤掉 #9', merge_commit_sha: BACK, head: { ...undo.head, sha: '8'.repeat(40) } }, was = { ...other, state: 'closed', merged_at: '2026-01-01T00:00:00Z', commits: [MERGE, THEIRS, TRIAL], head: { ...other.head, sha: TRIAL } };
for (const [what, more] of [['', { from: [TRIAL] }], [', and the live version came in already', { from: [TRIAL, NEWEST], behind: 0 }], [', from before its last commit', { from: [THEIRS] }], [', a very long one (GitHub names the first hundred commits)', { from: [TRIAL], others: [back9, { ...was, commits: [MERGE, THEIRS] }] }]]) {
  r = await ask({ behind: 3, others: [back9, was], ...more });
  check(/goes on from PR 9 \(merged\) «Another one», which PR 12 took back: [^\n]*without a word[^\n]*node scripts\/pr\.mjs 12 [^\n]*last line\.[^\n]*\n[^]*NEXT: /.test(r.text) && r.text.split('took back').length === 2, `Its branch goes on from what was taken back${what}: says that all of that goes out of it without a word, and where the way back is`, r.text);
}
for (const [what, more] of [['before its branch was made', { from: [NEWEST] }], ['and its branch had it only as a part of the live version', { from: [OLD, NEWEST] }], ['and its branch put it back already', { from: [TRIAL, NEWEST], notes: `Revert "撤掉 #9"\n\nThis reverts commit ${BACK}, reversing changes` }]]) {
  r = await ask({ behind: 3, others: [back9, was], ...more }); check(!/PR (9|12)\b/.test(r.text), `Something was taken back ${what}: nothing to say`, r.text);
}
// 3 was merged and broken, 4 took it off the site, 5 put it there again, 6 took it off again
const [three, four, five, sixth] = [['首页的新图'], ['撤掉 #3'], ['撤掉 #4'], ['撤掉 #5']].map(([title], i) => ({ ...other, number: i + 3, title, state: 'closed', merged_at: '2026-01-01T00:00:00Z', merge_commit_sha: String(i).repeat(40) })), last = (p) => ({ ...p, merge_commit_sha: NEWEST });
for (const [what, title, line] of [['what the last merge took off the site', '撤掉 #4', [last(four), three]], ['the same a second time', '撤掉 #6：修好了', [last(sixth), five, four, three]], ['the same, under another name', '首页的新图，修好了', [last(four), three]]]) {
  const how = { pr: { title }, others: line, tree: 'old-files' };
  r = await ask({ ...how, tested: '' }); check(!r.ready && !r.merge && !/file for file/.test(r.text) && /NEXT: [^\n]*all done that CLAUDE\.md wants before the tests[^\n]*node tests\/all\.mjs/.test(r.text), `It puts back ${what}: without a repair that is as broken as it was, so it is tested and looked at like all that is new`, r.text);
  r = await ask({ ...how, yes: '' }); check(!r.merge && r.preview && /NEXT: is all done [^\n]*unless a yes for this pull request still counts/.test(r.text) && !/to take it back/.test(r.text), `It puts back ${what}, tests green, no yes: asks like for all that is new, and the yes for the one that was taken off is not for this one`, r.text);
  r = await ask(how); check(r.merge && /NEXT: is that yes for another pull request, /.test(r.text), `It puts back ${what}, and Chun Hee said yes: that yes has to be a new one, not the one from before it was taken off`, r.text);
  r = await ask({ ...how, files: files(['modified', 'assets/a.png']) }); check(!r.merge && /assets\/a\.png: [^\n]*for a year[^\n]*\nNEXT: [^\n]*new name/.test(r.text), `It puts back ${what}, and a file in assets/ is another one now: that comes first`, r.text);
}
r = await ask({ pr: { title: '撤掉 #5' }, others: [last(five), four, three], tree: 'old-files', tested: '' }); check(r.ready && r.merge && /file for file/.test(r.text), 'It was put back, is broken again, and is taken off again at once: that is as urgent as the first time', r.text);
for (const title of ['撤掉 #7', '撤掉 #8']) { r = await ask({ pr: { title }, others: [{ ...other, number: 8, title: '撤掉 #8' }] }); check(r.merge, `Its title has a number that cannot be (${title}): still gives an answer`, r.text); }
r = await ask({ behind: 3, others: [{ ...back9, number: 13, title: '撤掉 #12' }, back9, was], from: [TRIAL] }); check(!/PR (9|12)\b/.test(r.text), 'It was taken back and brought back: nothing to say', r.text);
r = await ask({ behind: 3, others: [{ ...back9, number: 13, title: '撤掉 #12' }, back9, was], from: [back9.head.sha] }); check(!/PR (9|12)\b/.test(r.text), 'The same, and its branch goes on from the one that took it back: nothing to say, or somebody would take it out again', r.text);
r = await ask({ pr: { ...merged, head: { ref: 'my-branch', sha: TRIAL, repo: { full_name: 'chunhee-work/Pot' } } }, others: [back9, was] });
check(/PR 12 took it back\. /.test(r.text) && !/git revert|"target"/.test(r.text), 'Merged with another one, and that one was taken back: says that this one is gone too', r.text);
for (const [what, more] of [["a stranger's copy", { head: { ...undo.head, repo: { full_name: 'stranger/Pot' } } }], ['another branch than the live one', { base: { ref: 'staging' } }]]) {
  r = await ask({ pr: merged, others: [{ ...undo, ...more }] }); check(r.text.includes(`git revert -m 1 ${OLD}`) && !/PR 9\b/.test(r.text), `Merged, and one that says it takes it back comes from or goes to ${what}: does not count`, r.text);
}
r = await ask({ pr: merged, commits: [other.head.sha, HEAD], others: [{ ...other, state: 'closed', merged_at: '2026-01-01T00:00:00Z' }] });
check(/git revert[^\n]*PR 9 \(merged\) «Another one»/.test(r.text), 'Merged, and another one came in with it: says that the way back takes both', r.text);
r = await ask({ pr: merged, commits: [other.head.sha, HEAD], others: [more, not] });
check(/git revert[^\n]*PR 9 \(open\) «Another one»/.test(r.text) && !/PR 10\b/.test(r.text), 'Merged, and it had commits of one that is still open: says that the way back takes them too', r.text);
r = await ask({ pr: merged, title: "Merge branch 'my-branch' into their-branch", commits: [TRIAL, MERGE, HEAD] });
check(r.text.includes(`git revert ${HEAD} ${TRIAL},`) && !r.text.includes('-m 1') && !r.text.includes(MERGE), 'It came in with another one, so no single commit holds it: takes back its own commits, the newest first', r.text);
r = await ask({ pr: merged, others: [undo] }); check(/PR 9 \(open\) takes it back\.\nNEXT: [^\n]*node scripts\/pr\.mjs 9$/.test(r.text) && !/git revert|deployment|changed pages/.test(r.text), 'Merged, and a pull request that takes it back is open: it goes on there, with nothing else', r.text);
const later = { ...undo, state: 'closed', merged_at: '2026-01-01T00:00:00Z' };
r = await ask({ pr: merged, others: [later] }); check(/PR 9 took it back\. Wanted again\? node scripts\/pr\.mjs 9 shows how in its last line\.$/.test(r.text) && !/git revert|"target"|changed pages/.test(r.text), 'Merged and taken back: says so, and where the way back is. Nothing of it is live, so there is no page to open', r.text);
r = await ask({ pr: merged, others: [{ ...later, number: 12, title: '撤掉 #11' }, { ...later, number: 11 }, { ...undo, state: 'closed' }] });
check(r.text.includes(`git revert -m 1 ${OLD}`) && !/PR 1[12]\b/.test(r.text), 'Merged, taken back, and that taken back again: it is live once more, so names the command', r.text);
r = await ask({ pr: merged, others: [{ ...undo, number: 12, title: '撤掉 #11' }, { ...later, number: 11 }] });
check(/PR 11 took it back\. /.test(r.text) && !r.text.includes('git revert'), 'Merged and taken back, and the one that brings it back is only open: names the one that took it back', r.text);
r = await ask({ pr: { ...merged, base: { ref: 'staging' } } }); check(!r.merge && !r.preview && !r.text.includes('"target"') && !r.text.includes('git revert') && /staging/.test(r.text) && /\nNEXT: if it should go live, [^\n]*git cherry-pick <only your own commits>[^\n]*a new PR$/.test(r.text), 'Merged into another branch than the live one: nothing to put online, nothing to take back, and says how it gets to the live one', r.text);
r = await ask({ pr: { state: 'closed' } }); check(!r.merge && !r.preview && !r.text.includes('"target"') && /closed/i.test(r.text), 'Closed without a merge: nothing to do', r.text);
r = await ask({ pr: { base: { ref: 'staging' } } }); check(!r.ready && !r.merge && /staging/.test(r.text) && /cherry-pick/.test(r.text) && !/PATCH/.test(r.text), 'It goes into another branch than the live one: no merge, and only its own commits come along to the live one', r.text);
for (const repo of [{ full_name: 'stranger/Pot' }, null]) { r = await ask({ pr: { head: { ref: 'my-branch', sha: HEAD, repo } } }); check(!r.ready && !r.merge && !r.preview, `From ${repo ? "a stranger's copy" : 'a copy that is gone'}: no merge, no preview`, r.text); }

process.exit(bad ? 1 : 0);
