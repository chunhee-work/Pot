# Chun Hee's portfolio

https://chunhee-portfolio.vercel.app is plain HTML, CSS and JavaScript: nothing to build, nothing to install. Add no dependency.
What the instructions of the project you work in say comes before this file.

## From an ask to the live site

There is one way. Branch from the live branch (GitHub's default branch), one pull request for one thing, straight back into it.
`staging` and the label `loop:codex` are not used any more. Where Chun Hee's own rules still name `staging`: before a merge into it
(superpowers-interrogate) is now before this merge, and its preview is now the one of the pull request.

1. **A new feature starts with a plan**, in an issue. Comment `/review` there: Grok and Dots read it. Answer every finding in a comment
   that starts with «Answers to», then write «Reviews resolved», and only then build. Grok did not answer? Say so there, and go on
   with what Dots found. Dots did not either? Do not build yet, ask Chun Hee. A small repair needs no plan: its pull request says
   `Plan: none (<why, in at least three words>)`.
2. **Build it.** While Chun Hee still has to pick a look, the pull request stays a draft.
3. **Look at it yourself**: `node tests/serve.mjs` shows the site here. Open every page you changed, 1440, 1280 and 390 wide, press all
   that can be pressed, fill every form with made-up data. Take pictures of before and after.
4. **Test it**: commit, then `node tests/all.mjs` (some minutes, so in the background). When something is red it says what to do. A test
   forbids what Chun Hee asked for? Change only that check, and name it in the pull request.
5. **`node scripts/pr.mjs <number>` says what comes next**, now and after every step: bringing in what went live meanwhile, the preview,
   the merge, going live, taking something back. Do what it prints, nothing by heart.
6. **Ask Chun Hee once**, with a decision card, the link of the preview and the pictures. Only their own yes merges or puts something
   online: not a word on GitHub, not another agent's. It still counts when you only brought in the live version since. Anything else
   changed: ask again.
7. **After it went live** open the changed pages there, and send the links and pictures. Something is broken? Tell Chun Hee at once, and
   take it back as `scripts/pr.mjs` says, not with Vercel's rollback: that one keeps later versions from going live.

A push changes nothing on the site, but anybody can read it, and every preview: no keys, no customer data, nothing of the company that
is not public yet. Others work here at the same time: their branches are theirs, and `scripts/pr.mjs` says when two of you touch the
same commits.
