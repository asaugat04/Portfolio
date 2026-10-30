# Issue tracker: GitHub

Issues and specs live in GitHub Issues in `asaugat04/Portfolio`.
Use the `gh` CLI from this repository.

## Operations

- Verify the target: `gh repo view --json nameWithOwner`.
- Read: `gh issue view <number> --json number,title,body,labels,comments`.
- List: `gh issue list --state open --json number,title,body,labels`.
- Create: `gh issue create --title "..." --body-file <file>`.
- Comment: `gh issue comment <number> --body-file <file>`.
- Label: `gh issue edit <number> --add-label "..." --remove-label "..."`.
- Close: post the explanation as a comment, then `gh issue close <number>`.

Use actual newlines in body files. Publish only to the user's repository.
If the resolved target differs from `asaugat04/Portfolio`, confirm it before creating issues.

## Relationships

Use native GitHub sub-issues and issue dependencies when supported.
Otherwise, put `Part of #<parent>` and `Blocked by: #<number>` at the top
of child issues. Work is unblocked when every blocker is closed.

## Pull requests as a triage surface

PRs as a request surface: no.

## Skill terminology

“Publish to the issue tracker” means create a GitHub issue.
“Fetch the relevant ticket” means read that GitHub issue.

## Wayfinding

Use one issue labelled `wayfinder:map` for Notes, Decisions-so-far, and Fog.
Link child tickets as sub-issues, or use a task list with `Part of #<parent>`.
Label children `wayfinder:research`, `wayfinder:prototype`,
`wayfinder:grilling`, or `wayfinder:task`.
Choose the first open, unassigned child with no open blockers.
Claim it with `gh issue edit <number> --add-assignee @me`.
On completion, comment with the answer, close the child, and add a linked
summary to the map's Decisions-so-far.
