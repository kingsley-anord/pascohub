# 03 Roles and permissions

Who can open which page, call which action, and use which feature. The server checks every action; the
screens only hide what a person can't use. Team roles (lead, schema owner, and so on) are in
[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md).

## App roles

| Role | Who | How they get it |
| --- | --- | --- |
| Guest | Anyone not signed in | Default |
| User | A signed-in student | Sign up |
| Owner | The user who uploaded a given paper | Uploading it (a relation, not a stored role) |
| Admin | A user with `role = ADMIN` | The lead sets it in Prisma Studio |

## Page access

`Yes` = can open. `Login` = sent to `/login?next=<page>` and back after signing in. `Home` = sent to `/`.

| Page | Route | Guest | User | Admin |
| --- | --- | --- | --- | --- |
| Home | `/` | Yes, after the welcome screen (FR-AUTH-08) | Yes | Yes |
| Search results | `/search` | Yes | Yes | Yes |
| Paper | `/papers/:id` | Yes (active papers) | Yes (active, plus their own hidden ones) | Yes (all) |
| Upload | `/upload` | Login | Yes | Yes |
| Sign up | `/signup` | Yes | Home | Home |
| Log in | `/login` | Yes | Home | Home |
| Profile | `/u/:nickname` | Yes | Yes | Yes |
| Leaderboard | `/leaderboard` | Yes | Yes | Yes |
| Not found | any other path | Yes | Yes | Yes |

## Action access

What the API allows. A refused action returns the error shape with the code shown.

| Action | Route | Guest | User | Owner | Admin | Refused with |
| --- | --- | --- | --- | --- | --- | --- |
| Sign up, log in | `POST /auth/signup`, `POST /auth/login` | Yes | n/a | n/a | n/a | `RATE_LIMITED` after 5 wrong passwords (30 per network) or 10 sign-ups |
| Read own account | `GET /auth/me` | No | Yes | Yes | Yes | `UNAUTHENTICATED` |
| Change own password | `POST /auth/change-password` | No | Yes | Yes | Yes | `UNAUTHENTICATED`, `INVALID_CREDENTIALS`, `RATE_LIMITED` after 5 wrong passwords |
| List schools and courses | `GET /schools`, `GET /schools/:slug/courses` | Yes | Yes | Yes | Yes | n/a |
| Search papers | `GET /papers` | Yes | Yes | Yes | Yes | n/a |
| Open a paper | `GET /papers/:id` | Active only | Active only | Also hidden | Also hidden | `NOT_FOUND` |
| Record a view | `POST /papers/:id/view` | No | Yes (counts) | Yes (never counts) | Yes (counts) | `UNAUTHENTICATED` |
| Upload a paper | `POST /papers` | No | Yes | Yes | Yes | `UNAUTHENTICATED`, `RATE_LIMITED` after 20 a day |
| Upvote or remove upvote | `POST /papers/:id/vote` | No | Yes | No ([D-016](DECISIONS.md)) | Yes | `UNAUTHENTICATED`, `OWN_PAPER` |
| Report a paper | `POST /papers/:id/report` | No | Yes, once | No ([D-019](DECISIONS.md)) | Yes, once | `UNAUTHENTICATED`, `OWN_PAPER`, `ALREADY_REPORTED` |
| Delete a paper | `DELETE /papers/:id` | No | No | Yes | Yes | `UNAUTHENTICATED`, `FORBIDDEN` |
| Restore a hidden paper | Prisma Studio, no stars given back ([D-017](DECISIONS.md)) | No | No | No | Yes | n/a |
| See a public profile | `GET /users/:nickname` | Yes | Yes | Yes | Yes | `NOT_FOUND` |
| See the leaderboard | `GET /leaderboard` | Yes | Yes | Yes | Yes | n/a |

## Feature access

Which features each role gets, and which features can be cut if time runs short (cut order:
[D-018](DECISIONS.md)). The leaderboard has no school filter.

| Feature | Guest | User | Admin | Cut order |
| --- | --- | --- | --- | --- |
| Search by school, course, year, semester | Yes | Yes | Yes | Never cut |
| Read papers | Yes | Yes | Yes | Never cut |
| Upload | No | Yes | Yes | Never cut |
| Views count toward stars | No | Yes (not on own papers) | Yes | Never cut |
| Stars on profiles | Yes (see) | Yes (see, earn) | Yes | Never cut |
| Upvotes | No | Yes (not on own papers) | Yes | Never cut |
| Reporting and auto-hide | No | Yes (not on own papers) | Yes | 1st to cut |
| Leaderboard | Yes | Yes | Yes | 2nd to cut |
| Delete a paper | No | Own papers | Any paper | Never cut |
| Restore a hidden paper | No | No | Yes | Cut with reporting |

To cut a feature, remove its link and route in the client (lead) and leave its API in place. Record the cut
in [DECISIONS.md](DECISIONS.md).
