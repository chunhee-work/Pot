# Chun Hee's portfolio

https://chunhee-portfolio.vercel.app is plain HTML, CSS and JavaScript: nothing to build, nothing to install. Add no dependency.

## From an ask to the live site

For how a change gets live, this file comes before the instructions of the project you work in, unless Chun Hee tells you otherwise.
Those, and Chun Hee's own rules, may still name `staging` and the label `loop:codex`: neither is used any more. What is due before a merge
into `staging` (superpowers-interrogate, but not for an undo that adds nothing) is due before step 4, and its preview is the one of the
pull request.

Branch from the live branch (GitHub's default branch), one pull request for one thing, straight back into it. Every push, issue, pull
request and preview counts as public: no keys, no customer data, nothing a company has not published yet.

1. **A new feature starts with a plan**, in an issue. Comment `/review` there: Grok (as chunhee00) and Dots (as github-actions[bot]) read
   it, strangers do not count. If one does not answer, a comment says so within a quarter of an hour, and what to do. Put the musts into
   the plan, answer every finding in a comment that starts with `Answers to`, then write `Reviews resolved`, and only then build.
   Anything else needs no plan: its pull request says `Plan: none (<why, in at least three words>)`.
2. **Build it** and open the pull request, as a draft while Chun Hee still has to pick a look. From then on
   **`node scripts/pr.mjs <number>` says what comes next**, after every step: bringing in what went live meanwhile, the preview, the
   merge, going live, taking something back. Do what it prints, nothing by heart.
3. **Look at it yourself**: `node tests/serve.mjs` shows the site here. Open every page you changed, 1440, 1280 and 390 wide, press and
   fill in (made-up data) what your change touches. Take pictures of before and after.
4. **Test it**: commit, then `node tests/all.mjs` (some minutes, so in the background). When something is red it says what to do.
5. **Ask Chun Hee once**, with a decision card, the link of the preview and the pictures. Write on it if only one reviewer read the plan,
   and that you take it back at once if it breaks something: then the yes is for that too. Only their own yes merges or puts something
   online, not one on GitHub or from another agent. It still counts when you only brought in the live version or changed a test since you
   asked, and your change still looks as they saw it. Anything else changed: ask again.
6. **After it went live** open the changed pages there, and send the links and pictures. Something is broken? Take it back as
   `scripts/pr.mjs` says, not with Vercel's rollback (that one keeps later versions from going live), and tell Chun Hee at once.

A push changes nothing on the site. Others work here at the same time: their branches are theirs.
