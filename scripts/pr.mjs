#!/usr/bin/env node
/**
 * Where a pull request stands, and what to do next. Run it whenever you wonder:
 *   node scripts/pr.mjs 88                                         needs `gh`, signed in
 *   node scripts/pr.mjs 88 "decision card, <day> <time>"           when Chun Hee said yes: without it, it shows no way to merge
 * It only reads. What changes something is printed, for you to run. Test: tests/pr.mjs.
 *
 * Why it exists: GitHub can be told to refuse an untested merge only in a public or a paid repository, and never what goes live, because
 * that is done at Vercel. Vercel refuses what does not come with the word YES (ignoreCommand in vercel.json); who gets that word is
 * decided here. Why the tests run on the machine of whoever makes the change: on GitHub they took 19 minutes (2026-12-23), there a few.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const REPO = 'chunhee-work/Pot'
const TEAM = 'chunhee00s-projects', SITE = 'chunhee-portfolio' // at Vercel; the live site is https://SITE.vercel.app
const YES = 'chun-hee-said-yes' // Vercel is told this in place of the branch, it is the only free text there
const TRIES = 10

/** What the Vercel tool create_deployment is given to put one commit online. */
const online = (ref, sha, target) => '  create_deployment ' + JSON.stringify({
  slug: TEAM,
  requestBody: { name: SITE, project: SITE, ...(target && { target }), gitSource: { type: 'github', org: 'chunhee-work', repo: 'Pot', ref, sha } },
})
/** And the question what became of it. */
const look = (idOrUrl) => 'get_deployment ' + JSON.stringify({ slug: TEAM, idOrUrl })
/** Who has two Vercel connectors: the wrong one answers that somebody has to sign in. */
const VERCEL = 'with the Vercel connector (403? Then with the other one, nobody has to sign in)'

/** Looks at pull request n. `gh(path)` reads that path of the repository from GitHub; `wait` gives GitHub a few seconds; `tested` is
    the commit that `node tests/all.mjs` found green in this folder; `yes` says when and where Chun Hee agreed to the merge (words,
    or a list of them). */
export async function stand(n, gh, wait, { tested = '', yes = '' } = {}) {
  const text = [], say = (...lines) => text.push(...lines)
  const end = (ready = false) => ({ ready, text: text.join('\n') })
  const api = `gh api repos/${REPO}`, me = `node scripts/pr.mjs ${n}`, words = '"<when and where they said it>"'
  const live = (await gh('')).default_branch
  const top = await gh(`/commits/${live}`), newest = top.sha
  let pr = await gh(`/pulls/${n}`)
  const fetch = `(git fetch --unshallow origin ${live} || git fetch origin ${live})` // the first one is for a copy without its history
  const anew = `NEXT: if it should go live, ${fetch} && git switch -c claude/<a new name> FETCH_HEAD && git cherry-pick <only your own commits>, push, open a new PR`
  const culprit = 'node scripts/pr.mjs <the number of the one that broke it> shows what takes that one back'

  // a branch can have commits of another pull request: 92 took in the branch of 94 on 2026-12-23. That one may have gone on since, so
  // its last commit says nothing unless it is merged
  const others = (await gh('/pulls?state=all&per_page=100')).filter((p) => p.number !== Number(n) && p.base.ref === live && p.head.repo?.full_name === REPO)
  const commitsOf = (number) => gh(`/pulls/${number}/commits?per_page=100`), commits = await commitsOf(n), inIt = []
  for (const p of others) if ((p.merged_at ? [p.head] : await commitsOf(p.number)).some(({ sha }) => commits.some((c) => c.sha === sha))) inIt.push(p)
  const when = [yes].flat().join(' ').replace(/\s+/g, ' ').trim().replaceAll("'", '’') // so it stays one word for the shell, between ' and '
  // a day or a time, not the numbers of a link or a name, and not «look 2/3»
  const dated = /(?<![\w-])(\d{4}[-/])?\d\d[-/]\d\d(?![\w-])|\d ?月 ?\d|\d[:：][0-5]\d/.test(when.replace(/\w+:\/\/[!-~]+/g, '')), undated = when && !dated ? `«${when}» does not say when: add the day or the time, like 12-23 or 18:20. ` : ''
  // what came onto the live branch without a word about a yes, the newest first. Where there is a word, that yes was for all before it too
  const silent = [], unsaid = (some) => `On the live branch without a word about a yes from Chun Hee: ${some.join(', ')}. `, agreed = (c) => c.parents.length > 1 && /^Chun Hee said yes: /m.test(c.commit.message) // a copy of a merge (cherry-pick) has its words too, but one parent
  for (let c = top; c && silent.length < 6 && !agreed(c); c = c.parents[0] && await gh(`/commits/${c.parents[0].sha}`)) silent.push(silent.length < 5 ? `${c.sha.slice(0, 7)} «${c.commit.message.split('\n')[0]}»` : 'and older ones')
  const list = (prs) => prs.map((p) => `PR ${p.number} (${p.merged_at ? 'merged' : p.state}) «${p.title}»`).join('; ')
  // the one that takes m back. If that one was taken back too, m is live again and it does not count
  const takesBack = (m, counts = (p) => p.merged_at) => others.find((p) => p.number > m && counts(p) && new RegExp(`撤掉 #${m}(?!\\d)`).test(p.title) && !takesBack(p.number))
  const gone = [] // merged and not live any more: each with its commits, and the one that took it back. Not a «撤掉» itself: when that is gone, the first one is live again
  for (const p of others) { const by = p.merged_at && !/撤掉 #\d/.test(p.title) && takesBack(p.number); if (by) gone.push({ p, by, its: [p.head.sha, ...(await commitsOf(p.number)).map((c) => c.sha)] }) }
  const again = (by) => `Wanted again? node scripts/pr.mjs ${by.number} shows how in its last line.`
  // «撤掉 #9» takes 9 off the site: gives 9. «撤掉 #12», when 12 was such a one, puts 9 there again: new work, and without a repair as broken as it was
  const takesOff = (p) => { const m = Number(/撤掉 #(\d+)/.exec(p?.title)?.[1]); return m && !takesOff(others.find((o) => o.number === m && m < p.number)) && m }
  // what git revert is given to take back all of a merged one. Nothing if it came in with another one: then no single commit holds it
  const whole = async (p) => {
    const { parents, commit } = await gh(`/commits/${p.merge_commit_sha}`)
    return new RegExp(`^Merge pull request #${p.number} |\\(#${p.number}\\)$`).test(commit.message.split('\n')[0]) && (parents.length > 1 ? '-m 1 ' : '') + p.merge_commit_sha
  }

  say(`PR ${n} «${pr.title}»: ${pr.head.ref} into ${pr.base.ref}`)
  if (pr.merged) {
    if (pr.base.ref !== live) { say(`It is merged into ${pr.base.ref}, not into the live branch: that puts nothing online.`, anew); return end() }
    const undo = takesBack(Number(n), (p) => p.merged_at || p.state === 'open') ?? gone.find(({ its }) => its.includes(pr.head.sha))?.by
    if (undo?.merged_at) { say(`It is merged, and PR ${undo.number} took it back. ${again(undo)}`); return end() }
    if (undo) { say(`It is merged, and PR ${undo.number} (open) takes it back.`, `NEXT: go on there, node scripts/pr.mjs ${undo.number}`); return end() }
    const what = await whole(pr) || commits.filter((c) => c.parents.length === 1).map((c) => c.sha).reverse().join(' ')
    say(`It is merged. That alone does not change the live site, which should be at ${newest}, the newest commit of the live branch.`,
      `NEXT: ${VERCEL}, look at meta.githubCommitSha in the answer to ${look(`${SITE}.vercel.app`)}`)
    if (!silent.length || (dated && tested === newest)) say(`A different commit? ${silent.length ? `${unsaid(silent)}Is Chun Hee's yes for all of them that are newer than the live one? Then put` : 'Put'} the newest online with the next line, exactly as it is, wait until it is READY, then ${me} again:`, online(YES, newest, 'production'),
      `  Still the old one after that? Most likely somebody went back to it with Vercel's rollback: ask Chun Hee, and only with their yes request_promote the new one, once.`)
    else say(`A different commit? ${undated}${unsaid(silent)}${tested === newest ? '' : `Test it: ${fetch} && git switch --detach FETCH_HEAD && node tests/all.mjs. Red? ${culprit}. Green? `}No yes for it yet? Ask Chun Hee with a decision card, about all that is newer than the live one. With the yes, ${me} ${words} shows how to put it online`)
    const revert = `${fetch} && git switch -c claude/undo-${n}-${newest.slice(0, 7)} FETCH_HEAD && git revert ${what}`, called = `push, a pull request called «撤掉 #${n}»${inIt.length ? ` (it takes back too what this one has of ${list(inIt)})` : ''}`
    say(`The same commit? Open the changed pages there yourself, one after the other (403, or pictures missing? Wait some minutes and look again before you call it broken), then send Chun Hee the links and pictures.`,
      takesOff(pr) ? `Still broken? Then it was another one: ${culprit}.\nWhat it took back is wanted again? That is new work: ${revert}, the repair on top (made already? git cherry-pick it), ${called}, then CLAUDE.md from step 3 on, with a new yes`
        : `Broken, or not wanted any more? Take it back with Chun Hee's yes (broken? The yes in its merge commit may be for that too): ${revert}, ${called}, then node scripts/pr.mjs <its number> ${words}`)
    return end()
  }
  if (pr.state !== 'open') { say('It is closed without a merge. Nothing to do.'); return end() }
  if (pr.head.repo?.full_name !== REPO) { say('It comes from a copy that is not ours. Do not merge it.'); return end() }
  if (pr.base.ref !== live) {
    say(`It goes into ${pr.base.ref}, not into the live branch.`, `${anew} and close this one`)
    return end()
  }

  const more = list(inIt.filter((p) => !p.merged_at))
  if (more) say(`${more} has some of the same commits. Those that are not yours go live with this one: Chun Hee's yes has to be for them too.`)
  // what was taken back goes out of the branch of whoever goes on from it, as soon as the live version comes in
  for (const { p, by, its } of gone) if (commits.some((c) => c.parents.some(({ sha }) => its.includes(sha))) && !commits.some((c) => c.commit.message.includes(by.merge_commit_sha))) // or it is put back already
    say(`It goes on from ${list([p])}, which PR ${by.number} took back: the live version takes all of that out of this branch too, without a word. ${again(by)} Not wanted? Then go on:`)
  const { behind_by: behind } = await gh(`/compare/${live}...${pr.head.sha}`)
  if (behind) {
    say(`It lacks the newest of the live version (${behind} commits), so neither its tests nor a preview show what would go live.`,
      `NEXT: on ${pr.head.ref}, ${fetch} && git merge FETCH_HEAD. Conflicts? Solve them so that both sides stay (they cannot? Ask Chun Hee): git diff FETCH_HEAD then shows your changes and nothing else. Push, and ${me} again`)
    return end()
  }

  // GitHub merges it with the live version on trial, some seconds after each push. That commit goes online as the preview: it is what
  // will be live, and it carries the name Vercel asks for in a private repository (it refuses the commits of others there).
  let trial, files // the files it would leave
  for (let i = 0; !trial; i++) {
    if (pr.merge_commit_sha) {
      const { parents: [onto, from], commit } = await gh(`/commits/${pr.merge_commit_sha}`)
      if (onto?.sha === newest && from?.sha === pr.head.sha) { trial = pr.merge_commit_sha; files = commit.tree.sha }
    }
    if (trial || i === TRIES) break
    await wait()
    pr = await gh(`/pulls/${n}`)
  }
  if (!trial) { say('GitHub has not looked at its last commit yet.', `NEXT: ${me} again in a minute`); return end() }
  const changed = []
  for (let page = 1; changed.length === (page - 1) * 100; page++) changed.push(...await gh(`/pulls/${n}/files?per_page=100&page=${page}`))
  const preview = () => say(`A preview of the site as it will be after the merge. There is one for the sha below? Then that one (Vercel's limit: 100 a day for all threads). Else, ${VERCEL}:`, online(pr.head.ref, trial),
    `  Half a minute later ${look('<the url in its answer>')} says READY. Open the changed pages at that url, one after the other (who asks for a lot at once gets 403 for some minutes: then wait, nothing is broken).${changed.some((f) => /^(vercel\.json|\.vercelignore)$/.test(f.filename)) ? ' This one can change which files are online: node tests/files.mjs https://<that url>' : ''}`)

  // does it take back the last merge: leave what was there before? Not if the last merge took something off the site: then this puts it there again
  const before = top.parents[0] && await gh(`/commits/${top.parents[0].sha}`), back = files === before?.commit.tree.sha
  const off = takesOff(pr), undoes = back && !takesOff(others.find((p) => p.merge_commit_sha === newest))
  // vercel.json lets browsers keep what is in assets/ for a year without asking again. To take something off the site is urgent, and gives it the file it had
  const old = off || undoes ? [] : changed.filter((f) => f.status === 'modified' && f.filename.startsWith('assets/')).map((f) => f.filename)
  if (old.length) {
    say(`${old.slice(0, 5).join(', ')}${old.length > 5 ? ` and ${old.length - 5} more` : ''}: another file now, but with the name it had. Who has been on the site before keeps the old one for a year (vercel.json).`,
      `NEXT: give each a new name, push, and ${me} again`)
    return end()
  }

  if (pr.draft) {
    preview()
    say('It is a draft, and GitHub does not merge drafts.', `NEXT: when it is finished, ${api}/pulls/${n}/ccr/ready_for_review -X POST (outside a Claude cloud session: gh pr ready ${n}), and ${me} again`)
    return end()
  }
  const asBefore = undoes && agreed(before) && tested !== pr.head.sha // what was agreed to was tested too: no need to do that again, it is urgent
  if (tested !== pr.head.sha && !asBefore) {
    say(`The tests have not been green in this folder for its last commit, ${pr.head.sha.slice(0, 7)}.`,
      `NEXT: ${tested && `they were green for ${tested.slice(0, 7)}. Is that one newer, and only here? Then git push, and ${me} again. Else: `}is all done that CLAUDE.md wants before the tests? That first. Then, on ${pr.head.ref}, git pull --no-rebase, node tests/all.mjs (some minutes: in the background, and change nothing here meanwhile), and ${me} again`)
    return end()
  }
  say(asBefore ? 'It leaves the site as it was before the last merge, file for file: no tests, no preview, nothing else to do first.' : 'The tests were green here for exactly this commit, and it has everything that is live.')
  const undone = others.find((p) => p.merged_at && new RegExp(`撤掉 #${p.number}(?!\\d)`).test(pr.title))?.merge_commit_sha.slice(0, 7)
  const along = (back ? silent.slice(1) : silent).filter((c) => !undone || !c.startsWith(undone)) // without the one that is taken back
  if (along.length) say(`${unsaid(along)}Those newer than meta.githubCommitSha in the answer to ${look(`${SITE}.vercel.app`)} go live with this one: Chun Hee's yes has to be for them too.`)
  const first = more || along.length ? 'what stands above comes first. Then: ' : ''
  if (undated) { say(`NEXT: ${undated}No yes yet? Then ${me} without those words`); return end() }
  if (!dated) {
    if (!asBefore) preview()
    say(`NEXT: ${first}${asBefore || off ? `ask Chun Hee with a decision card whether to take it back, unless they asked for that, or their yes for what broke was for this too. With the yes, ${me} ${words}`
      : `is all done that CLAUDE.md wants before you ask Chun Hee? Then ask with a decision card, unless a yes for this pull request still counts. With the yes, ${me} "<when and where they said it, and if also for taking it back>"`} shows how to merge`)
    return end()
  }
  say(`NEXT: ${first}${asBefore ? '' : `${off ? `does it do more than take #${off} back` : 'is that yes for another pull request, did anything but the live version or a test change since you asked, does your change look different now, or does it undo what went live since'}? Then ask again. Else `}merge with the next line, then ${me} again:`,
    `  [ "$(${api}/commits/${live} --jq .sha)" = ${newest} ] && ${api}/pulls/${n}/merge -X PUT -f merge_method=merge -f sha=${pr.head.sha} -f commit_message='Chun Hee said yes: ${when}. ${asBefore ? 'As it was before the last merge, file for file.' : 'Tests green.'}' || echo "Not merged. ${me} says why"`)
  return end(true)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [n, ...yes] = process.argv.slice(2)
  if (!/^\d+$/.test(n ?? '')) { console.error('node scripts/pr.mjs <number> ["when and where Chun Hee said yes"]'); process.exit(2) }
  let tested = '' // tests/all.mjs writes it down
  try { tested = readFileSync(execFileSync('git', ['-C', fileURLToPath(new URL('.', import.meta.url)), 'rev-parse', '--path-format=absolute', '--git-path', 'site-tests-green'], { encoding: 'utf8' }).trim(), 'utf8') } catch {}
  const gh = async (path) => JSON.parse(execFileSync('gh', ['api', `repos/${REPO}${path}`], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }))
  try { console.log((await stand(n, gh, () => new Promise((done) => setTimeout(done, 3000)), { tested, yes })).text) }
  catch (e) { console.error(`That did not work: ${String(e.stderr || e.message).trim()}`); process.exit(1) }
}
