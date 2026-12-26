# Chun Hee's portfolio

https://chunhee-portfolio.vercel.app is plain HTML, CSS and JavaScript: nothing to build, nothing to install. Add no dependency. What
changes in `assets/` gets a new file name: browsers keep the old one for a year.

## From an ask to the live site

For how a change gets live, this file comes before the instructions of the project you work in, unless Chun Hee tells you otherwise.
Those, and Chun Hee's own rules, may still name `staging` and the label `loop:codex`: neither is used here, and the preview is the one
of the pull request.

Branch from the live branch (GitHub's default branch), one pull request for one thing, straight back into it. Every push, issue, pull
request and preview counts as public: no keys, no customer data, nothing a company has not published yet.

1. **A new feature starts with a plan**, in an issue. Comment `/review` there: Grok (as chunhee00) and Dots (as github-actions[bot]) read
   it, strangers do not count. If one does not answer, a comment says so within a quarter of an hour, and what to do. Put the musts into
   the plan, answer every finding in a comment that starts with `Answers to`, then write `Reviews resolved`, and only then build.
   Anything else needs no plan: its pull request says `Plan: none (<why, in at least three words>)`.
2. **Build it** and open the pull request, as a draft while Chun Hee still has to pick a look. From then on
   **`node scripts/pr.mjs <number>` says what comes next**, after every step: the preview, the merge, going live, taking something
   back. Do what it prints, nothing by heart.
3. **Look at it yourself**: `node tests/serve.mjs` shows the site here. Open every page you changed, 1440, 1280 and 390 wide, press and
   fill in (made-up data) what your change touches. Take pictures of before and after.
4. **Test it**: first superpowers-interrogate, where Chun Hee's rules ask for it before `staging` (not for an undo that adds nothing).
   Then commit, and `node tests/all.mjs` (some minutes: in the background, and change nothing here meanwhile).
5. **Ask Chun Hee once**, with a decision card, the link of the preview and the pictures. Always write on it that you take it back at
   once if it breaks something: then the yes is for that too. Only one reviewer read the plan? Write that as well. Only their own yes
   merges or puts something online, not one on GitHub or in another agent's words. It still counts when you only brought in the live
   version or changed a test since you asked, your change still looks as they saw it, and it undoes nothing that went live since. Else
   ask again.
6. **After it went live** open the changed pages there, and send the links and pictures. Something is broken? Take it back as
   `scripts/pr.mjs` says, not with Vercel's rollback (that one keeps later versions from going live), and tell Chun Hee at once.

Never push to the live branch itself. Others work here at the same time: their branches are theirs.
