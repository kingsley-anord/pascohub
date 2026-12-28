# Reviewing

How the lead (and anyone the lead asks, including a reviewing agent) reviews and merges a pull request.
Contributors are welcome to read it: it is exactly how their work is checked.

A reviewing agent reviews, runs the checks and drafts comments. It never approves, merges or posts unless
the lead says so for that PR.

## Steps

1. **Read the task first, then the PR:** the issue (scope, done when), the FR and screen IDs it names, then
   the PR description.
2. **Check it out with today's `develop` merged in,** so you test what merging would give:
   ```powershell
   gh pr checkout <N>
   git merge origin/develop     # local only, never pushed
   ```
   A conflict here means the author must merge `develop` first: ask for it.
3. **Run the checks** in every folder the PR changed: `npm run lint`, `npm run build`. CI must be green too.
4. **Read the diff** against [AGENTS.md](../AGENTS.md) and the task. Look hardest at:
   - permission checks on the server, and no `email` or `passwordHash` in public responses;
   - uploads (`file-type` check, no `.withMetadata()`, nothing on disk);
   - stars, views and votes inside one transaction;
   - shared files changed by someone who doesn't own them;
   - files outside the task's scope, each with a reason;
   - new packages, settings and migrations, each listed in the PR's deploy steps.
5. **Use it:** the screens in each state at 360 px and on a laptop, or the endpoints in Thunder Client.
6. **Write the review:** start with what is good; then a numbered list of changes, each with the file, the
   problem and the fix. Few comments, each about a risk, a rule or a clearly better approach. No style nits.

## Decisions

| Situation | Do |
| --- | --- |
| Checks pass, matches the task, everything outside the scope is explained | Approve and merge |
| Fixable problems, round 1 or 2 | Request changes with the numbered list |
| Still gaps after round 2 | Finish it (below) |
| Big work outside the task | Ask to move it to its own branch and issue; review the rest |
| Secrets or real people's data, or an edited migration | Request changes, whatever the round |

**Rules freeze:** judge a PR by the rules as they were when it was opened. A rule added later is applied by
the lead when merging or finishing, never sent back as a finding, except for security, private data and
build breaks.

## Merging (keeps everyone's credit)

- **Squash and merge** into `develop`. The title is the PR title, a Conventional Commit, with the PR number:
  `feat: add school picker (#12)`.
- The commit message must end with a `Co-authored-by:` line for **every person whose commits are in it**.
  GitHub usually adds them; check before confirming. Format:
  `Co-authored-by: nickname <id+login@users.noreply.github.com>`, where `gh api users/<login> --jq .id`
  gives the id.
- GitHub deletes the branch after merging.
- Then: copy the PR's deploy steps into [DEPLOYMENT.md](DEPLOYMENT.md#next-release), and fold its status note
  into [STATUS.md](STATUS.md), in one small `docs:` commit through a PR.

## Finishing a PR (after round 2)

```powershell
gh pr checkout <N>
git switch -c fix/<area>-<short-description>-finish
# fixes, in small commits
git push -u origin HEAD
gh pr create --base develop --title "<their title> (finished)" --body "Finishes #<N>."
gh pr close <N> --comment "Finished in #<M>, thanks!"
```

Their commits stay in the history with their name, and the squash commit carries `Co-authored-by:` for them.
Never push to their branch.
