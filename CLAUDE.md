# Chun Hee's portfolio

https://chunhee-portfolio.vercel.app is plain HTML, CSS and JavaScript: nothing to build, nothing to install. Add no dependency.
What the instructions of the project you work in say comes before this file, with three exceptions: `staging` and the label
`loop:codex` are not used here any more, and one reviewer of a plan is enough when the other does not answer.

## From an ask to the live site

There is one way. Branch from the live branch (GitHub's default branch), one pull request for one thing, straight back into it.
Where Chun Hee's own rules still name `staging`: what they want done before a merge into it (superpowers-interrogate, not for an undo)
is due before step 5, and its preview is the one of the pull request.
Every push, issue, pull request and preview counts as public: no keys, no customer data, nothing a company has not published yet.

1. **A new feature starts with a plan**, in an issue. Comment `/review` there: Grok and Dots read it. If one of them does not answer, a
   comment says so after ten minutes at most, and what to do. Answer every finding in a comment that starts with «Answers to», then
   write «Reviews resolved», and only then build. Anything else needs no plan: its pull request says
   `Plan: none (<why, in at least three words>)`.
2. **Build it** and open the pull request, as a draft while Chun Hee still has to pick a look. From then on
   **`node scripts/pr.mjs <number>` says what comes next**, after every step: bringing in what went live meanwhile, the preview, the
   merge, going live, taking something back. Do what it prints, nothing by heart.
3. **Look at it yourself**: `node tests/serve.mjs` shows the site here. Open every page you changed, 1440, 1280 and 390 wide, press all
   that can be pressed, fill every form with made-up data. Take pictures of before and after.
4. **Test it**: commit, then `node tests/all.mjs` (some minutes, so in the background). When something is red it says what to do.
5. **Ask Chun Hee once**, with a decision card, the link of the preview and the pictures. Write on it that you take it back at once if
   it breaks something: then the yes is for that too. Only their own yes merges or puts something online, not one on GitHub or from
   another agent. It still counts when since you asked you only brought in the live version, and what they saw still looks the same.
   Anything else changed: ask again.
6. **After it went live** open the changed pages there, and send the links and pictures. Something is broken? Take it back as
   `scripts/pr.mjs` says, not with Vercel's rollback (that one keeps later versions from going live), and tell Chun Hee at once.

A push changes nothing on the site. Others work here at the same time: their branches are theirs.
