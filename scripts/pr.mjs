#!/usr/bin/env node
/**
 * Where a pull request stands, and what to do next. Run it whenever you wonder, and once more right before you merge:
 *   node scripts/pr.mjs 88        needs `gh`, signed in
 * It only reads. What changes something is printed, for you to run. Test: tests/pr.mjs.
 *
 * Why it exists: GitHub refuses an untested merge only in a public or a paid repository.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const REPO = 'chunhee-work/Pot'
const TEAM = 'chunhee00s-projects', SITE = 'chunhee-portfolio' // at Vercel; the live site is https://SITE.vercel.app
const TRIES = 10
const STUCK = 40 // minutes: a run may take 30, so after that it is still waiting for a machine

/** What the Vercel tool create_deployment is given to put one commit online. */
const online = (ref, sha, target) => '  create_deployment ' + JSON.stringify({
  slug: TEAM,
  requestBody: { name: SITE, project: SITE, ...(target && { target }), gitSource: { type: 'github', org: 'chunhee-work', repo: 'Pot', ref, sha } },
})
/** And the question what became of it. */
const look = (idOrUrl) => 'get_deployment ' + JSON.stringify({ slug: TEAM, idOrUrl })

/** Looks at pull request n. `gh(path)` reads that path of the repository from GitHub; `wait` gives GitHub a few seconds; `here` is
    the commit that `node tests/all.mjs` found green on this machine. */
export async function stand(n, gh, wait, here = '') {
  const text = [], say = (...lines) => text.push(...lines)
  const end = (ready = false) => ({ ready, text: text.join('\n') })
  const api = `gh api repos/${REPO}`, me = `node scripts/pr.mjs ${n}`
  const live = (await gh('')).default_branch
  const newest = (await gh(`/commits/${live}`)).sha
  let pr = await gh(`/pulls/${n}`)
  const fetch = `(git fetch --unshallow origin ${live} || git fetch origin ${live})` // the first one is for a copy without its history

  say(`PR ${n}, ${pr.title}: ${pr.head.ref} into ${pr.base.ref}`)
  if (pr.merged) {
    if (pr.base.ref !== live) { say(`It is merged into ${pr.base.ref}, not into the live branch. Nothing to do.`); return end() }
    const undo = (await gh('/pulls?state=all&per_page=100')).find((p) => (p.merged_at || p.state === 'open') && new RegExp(`撤掉 #${n}(?!\\d)`).test(p.title))
    say(`It is merged. That alone does not change the live site, which should be at ${newest}, the newest commit of the live branch.`,
      `NEXT: look at meta.githubCommitSha in the answer to ${look(`${SITE}.vercel.app`)}`,
      `Another one? Put the newest online with the next line, wait until it is READY, then ${me} again:`, online(live, newest, 'production'),
      `The same? node tests/files.mjs https://${SITE}.vercel.app, open the changed pages yourself, then send Chun Hee their address and pictures.`,
      undo ? `PR ${undo.number} (${undo.merged_at ? 'merged' : 'open'}) takes it back.`
        : `Broken, or not wanted any more? What takes it back: ${fetch} && git switch -c undo-${n} FETCH_HEAD && git revert -m 1 ${pr.merge_commit_sha}, push, and a PR called «撤掉 #${n}»`)
    return end()
  }
  if (pr.state !== 'open') { say('It is closed without a merge. Nothing to do.'); return end() }
  if (pr.head.repo?.full_name !== REPO) { say('It comes from a copy that is not ours. Do not merge it.'); return end() }
  if (pr.base.ref !== live) {
    say(`It goes into ${pr.base.ref}, not into the live branch.`,
      `NEXT: if it should go live, ${fetch} && git switch -c <a new name> FETCH_HEAD && git cherry-pick <only your own commits>, push, open a new PR and close this one`)
    return end()
  }

  const byHand = `${fetch} && git merge FETCH_HEAD, solve the conflicts, push`
  const { behind_by: behind } = await gh(`/compare/${live}...${pr.head.sha}`)
  if (pr.mergeable === false) {
    say('It conflicts with the live version, so there is no preview and GitHub does not test it.', `NEXT: ${byHand}`)
    return end()
  }
  if (behind) {
    say(`It lacks the newest of the live version (${behind} commits), so neither its tests nor a preview show what would go live.`,
      `NEXT: ${api}/pulls/${n}/update-branch -X PUT, wait ten seconds, git pull. If GitHub refuses: ${byHand}`)
    return end()
  }

  // GitHub merges it with the live version on trial, some seconds after each push. That commit goes online as the preview: it is what
  // will be live, and it carries the name Vercel asks for in a private repository (it refuses the commits of others there).
  let trial = ''
  for (let i = 0; pr.mergeable !== false && !trial; i++) {
    if (pr.mergeable && pr.merge_commit_sha) {
      const [onto, from] = (await gh(`/commits/${pr.merge_commit_sha}`)).parents
      if (onto?.sha === newest && from?.sha === pr.head.sha) trial = pr.merge_commit_sha
    }
    if (trial || i === TRIES) break
    await wait()
    pr = await gh(`/pulls/${n}`)
  }
  if (!trial) { say('GitHub has not looked at its last commit yet.', `NEXT: ${me} again in a minute`); return end() }
  say('A preview of the site as it will be after the merge (already made for this commit? Use that one, Vercel makes 100 a day):', online(pr.head.ref, trial),
    `  Half a minute later ${look('<the url in its answer>')} says READY. The address is its alias: node tests/files.mjs https://<alias>, then open the changed pages.`)

  if (pr.draft) {
    say('It is a draft, and GitHub does not test drafts.', `NEXT: when it is finished, ${api}/pulls/${n}/ccr/ready_for_review -X POST (outside a Claude cloud session: gh pr ready ${n})`)
    return end()
  }

  const { workflow_runs: runs } = await gh(`/actions/workflows/site-tests.yml/runs?head_sha=${pr.head.sha}&per_page=100`)
  const test = runs.find((r) => r.conclusion !== 'skipped')
  const stuck = test && test.status !== 'completed' && Date.now() - Date.parse(test.run_started_at) > STUCK * 60e3
  if (test && test.status !== 'completed' && !stuck) { say('site-tests is running. It takes five to ten minutes.', `NEXT: wait, then ${me} again`); return end() }
  let note = ''
  if (test?.conclusion !== 'success') {
    const [job] = test && !stuck ? (await gh(`/actions/runs/${test.id}/jobs`)).jobs : []
    if (job?.steps?.length) {
      const log = String(await gh(`/actions/jobs/${job.id}/logs`).catch(() => '')).split('\n').map((l) => l.replace(/^\S+Z /, '').trim())
      const result = log.findLastIndex((l) => l.startsWith('Red:')) // what tests/all.mjs says at its end, about what was red twice
      say(`site-tests is red: ${job.html_url}`)
      if (result < 0) say('It never came to its end, so this may be the machine.', 'NEXT: run it once more:', `  ${api}/actions/runs/${test.id}/rerun-failed-jobs -X POST`)
      else say(...log.slice(result).filter((l) => /^(FAIL|Red:)/.test(l)).slice(0, 20).map((l) => '  ' + l), 'NEXT: repair it. Another run does not help: if only a few were red, they have already had a second try by themselves')
      return end()
    }
    if (here !== pr.head.sha) {
      say(stuck ? 'GitHub has had no machine for the tests for a long time.' : test ? "GitHub stopped the tests before their first step: this month's free minutes are probably used up." : 'GitHub has not started the tests for its last commit.',
        `NEXT: ${test ? '' : `${me} again in five minutes. Still not started (GitHub is down, or this month's free minutes are used up)? Then `}git pull, node tests/all.mjs in this folder, and ${me} again: it knows which commit was green here. Tell Chun Hee that GitHub did not test it`)
      return end()
    }
    note = ' Tests ran on another machine, not on GitHub.'
  }
  say(note ? 'The tests were green on this machine for exactly this commit, and it has everything that is live.' : 'site-tests is green, and it has everything that is live.',
    `NEXT: is anything missing that the table in the project instructions asks for? That first. Then look at the preview yourself, and ask Chun Hee with a decision card unless they already said yes to this. With their yes: ${me} once more, merge with the next line, ${me} again:`,
    `  [ "$(${api}/commits/${live} --jq .sha)" = ${newest} ] && ${api}/pulls/${n}/merge -X PUT -f merge_method=merge -f sha=${pr.head.sha} -f commit_message="Approved by Chun Hee: <when>.${note}" || echo "Not merged. ${me} says why"`)
  return end(true)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [n] = process.argv.slice(2)
  if (!/^\d+$/.test(n ?? '')) { console.error('node scripts/pr.mjs <number>'); process.exit(2) }
  let here = '' // tests/all.mjs writes it down
  try { here = readFileSync(execFileSync('git', ['-C', fileURLToPath(new URL('.', import.meta.url)), 'rev-parse', '--path-format=absolute', '--git-path', 'site-tests-green'], { encoding: 'utf8' }).trim(), 'utf8') } catch {}
  const gh = async (path) => {
    const out = execFileSync('gh', ['api', `repos/${REPO}${path}`], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] })
    return path.endsWith('/logs') ? out : JSON.parse(out)
  }
  try { console.log((await stand(n, gh, () => new Promise((done) => setTimeout(done, 3000)), here)).text) }
  catch (e) { console.error(`GitHub did not answer: ${String(e.stderr || e.message).trim()}`); process.exit(1) }
}
