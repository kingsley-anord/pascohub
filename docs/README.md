# Docs

Everything about PascoBooks that isn't code. Each topic lives in one file; other files link to it
instead of repeating it. If two files disagree, say so in an issue.

## Reading order

New to the project? Read these first, in this order (about 40 minutes):

1. [STATUS.md](STATUS.md): where the build is right now.
2. [../AGENTS.md](../AGENTS.md): the rules for every person and agent.
3. [../CONTRIBUTING.md](../CONTRIBUTING.md): branches, pull requests, reviews, conflicts.
4. [01-overview.md](01-overview.md): what we are building and why.
5. [SETUP.md](SETUP.md): get it running on your computer.
6. The doc for your role:

| Role | Read next |
| --- | --- |
| Schema owner | [04-data-contract.md](04-data-contract.md), [06-backend-plan.md](06-backend-plan.md) (B-02, B-03) |
| Backend | [04-data-contract.md](04-data-contract.md), [06-backend-plan.md](06-backend-plan.md), [../ARCHITECTURE.md](../ARCHITECTURE.md) |
| Frontend | [05-frontend.md](05-frontend.md), [04-data-contract.md](04-data-contract.md), [../ARCHITECTURE.md](../ARCHITECTURE.md), [DESIGN.md](DESIGN.md) |
| Design | [DESIGN.md](DESIGN.md), [05-frontend.md](05-frontend.md) |
| Content and testing | [07-testing.md](07-testing.md), [08-roadmap.md](08-roadmap.md) (CT tasks) |
| Lead | everything, starting with [08-roadmap.md](08-roadmap.md) and [REVIEWING.md](REVIEWING.md) |

## Product docs

| File | What it settles |
| --- | --- |
| [01-overview.md](01-overview.md) | What the app is, who uses it, scope, what success looks like |
| [02-requirements.md](02-requirements.md) | Every behaviour rule, with `FR-` IDs |
| [03-roles-permissions.md](03-roles-permissions.md) | Page access, action access and feature access |
| [04-data-contract.md](04-data-contract.md) | Database schema, API shapes, error codes, school seeding, mock data rules |
| [05-frontend.md](05-frontend.md) | Screens (`S-` IDs), states, responsive rules, school search ranking, frontend tasks |
| [06-backend-plan.md](06-backend-plan.md) | Backend tasks (`B-` IDs) in build order |
| [07-testing.md](07-testing.md) | Test cases (`TC-` IDs) and the demo smoke test |
| [08-roadmap.md](08-roadmap.md) | The 14-day plan and the content and testing tasks |

## Running lists

| File | What it holds |
| --- | --- |
| [STATUS.md](STATUS.md) | Where the build is (short) |
| [status/notes/](status/notes/README.md) | One note per branch |
| [DECISIONS.md](DECISIONS.md) | Decisions (`D-` IDs) |
| [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md) | Questions not settled yet (`Q-` IDs) |
| [CARRY-FORWARD.md](CARRY-FORWARD.md) | Out-of-scope ideas kept for later (`C-` IDs) |

## How we work

| File | What it covers |
| --- | --- |
| [SETUP.md](SETUP.md) | Local set-up, the school list conversion, GitHub settings for the lead |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Hosting, settings names, release steps, the next release |
| [COMPONENTS.md](COMPONENTS.md) | Shared components and how to use them |
| [DESIGN.md](DESIGN.md) | Name, logo, colours, fonts, the Tailwind theme (`DS-` tasks) |
| [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) | The folder tree, the team, who owns what |
| [REVIEWING.md](REVIEWING.md) | How pull requests are reviewed and merged |
| [templates/task.md](templates/task.md) | The task template, for bigger tasks |
