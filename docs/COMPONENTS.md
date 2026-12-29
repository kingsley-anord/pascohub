# Components

The shared pieces every screen is built from. See them all, in every state, at `/ui` in the running app.

**The rule:** use these. Never make a second button, card, dialog, picker and so on. If one is missing or
can't do what you need, ask in your issue; it is changed here, once, for everyone.

Import with `@/`, which means `client/src/`:

```jsx
import { Button } from '@/components/ui/button';
```

## Basics (`client/src/components/ui/`)

shadcn/ui components on Radix, in JavaScript, restyled with our tokens ([DESIGN.md](DESIGN.md)).

| Component | File | Use it for |
| --- | --- | --- |
| `Button` | `button` | Every button. `variant`: default, secondary, outline, ghost, destructive, link. `isLoading` shows a spinner. `asChild` turns a `Link` into a button. |
| `Input`, `Textarea` | `input`, `textarea` | Text boxes, inside a `Field` |
| `Select` and its parts | `select` | A short fixed list (semester, exam type), inside a `Field` |
| `Checkbox`, `Label` | `checkbox`, `label` | Usually through `CheckboxField` and `Field` |
| `Card` and its parts | `card` | A white box with a border |
| `Dialog` and its parts | `dialog` | Confirming something, or a short form |
| `DropdownMenu` and its parts | `dropdown-menu` | A short list of actions behind a button |
| `Skeleton` | `skeleton` | A grey block shaped like what is loading |
| `Toaster` | `toaster` | Already in the Layout. Call `toast.success('...')` or `toast.error('...')` from `sonner` |

## Shared pieces (`client/src/components/`)

| Component | Use it for |
| --- | --- |
| `Layout`, `Header`, `TopBar`, `BottomNav` | Around every page already. Don't add them to a screen. |
| `AccountMenu`, `InstallSteps` | The circle at the top right and its menu. In the header already. The rows and themes are in `accountMenuItems.js`. |
| `PageHeader` | The title at the top of a page. Also sets the browser tab's title. `isInTopBar` hides it on phones, where the top bar has the same name. |
| `Field` | Label, control, hint and error message, linked for screen readers |
| `PasswordInput` | An `Input` for a password, with a show/hide button. Goes inside a `Field` |
| `SelectField` | A short fixed list in a form, with its label and error. Give it `control` from `useForm` and `options` from `lib/labels.js` |
| `CheckboxField` | A tick box with its text and error message |
| `PaperPicture` | A paper's first page, or a PDF box when it can't load. Give it a size with `className` |
| `PaperList`, `PaperCard` | Papers in a list. `<PaperList isLoading />` shows skeletons. `isBrief` is for lists of many schools: it adds the school and leaves out the exam type, uploader and upvotes. `isInCourse` is for papers under their course's heading: the card starts with the year and semester. |
| `Pagination` | Previous and Next |
| `StarCount` | A person's stars |
| `LoadingStar` | The loading animation: the logo's star over a line, both in rainbow colours. `message` says what is loading; without one it is gone. `share` (0 to 1) makes the line show real progress. `isQuiet` is for all but the first of many. |
| `Snowfall` | Snow for 3 seconds after `startSnowfall()` from `@/lib/snowfall`. Only for a successful upload. In the Layout already. |
| `EmptyState` | Nothing to show: say what is missing and what to do next |
| `ErrorState` | A failed request: its message and "Try again" |
| `SlowServerNotice` | Shows by itself after 5 seconds. Don't add it to a screen. |
| `UpdateNotice` | Offers a new version of the app. In the Layout already. |
| `Combobox` | The base of the two pickers below. Use those instead. |
| `PlaceholderPage` | Stands in for screens that aren't built yet |

## Pickers (`client/src/features/schools/`)

| Component | Use it for |
| --- | --- |
| `SchoolPicker` | `value` is a School or `null`; `onChange` gets a School or `null` |
| `SchoolBadge` | A school's logo, or its short name or initials in its own colour. Decoration only: put the school's name next to it. `className` gives another size |
| `CourseAutocomplete` | The same for a Course. Needs `schoolSlug`, and `key={school?.slug}`. `allowNew` (upload only) also offers a code we don't have, as `{ code, title: '', isNew: true }`. |

## Loading data

Get data from your feature's `api.js`, through `useRequest`. It gives you all four states:

```jsx
const { data, error, isLoading, retry } = useRequest('leaderboard', getLeaderboard);

if (isLoading) return <LeaderboardSkeleton />;
if (error) return <ErrorState error={error} onRetry={retry} />;
if (data.items.length === 0) return <EmptyState title="No stars yet" />;
return <LeaderboardTable rows={data.items} />;
```

Papers, search results and files use `LoadingStar` while they load. Other screens keep their skeletons.

To see each state on mock data, add `?mock=error` or `?mock=empty` to the page's address.

## Forms

Use `react-hook-form` with a `zod` schema, and `Field` around every control. Copy the pattern in
`client/src/features/uiPreview/SampleForm.jsx`. When the API refuses the form, `showApiError` from
`@/lib/formErrors` puts each message next to its field.

## Who is signed in

`useCurrentUser()` from `@/lib/auth` gives the user or `null`. To send a guest to log in and back again, link
to `toLogin(location)` from `@/features/auth/nextPath`.

## Adding or changing a shared component

1. Ask in your issue first.
2. Use theme classes only: no hex values and no one-off sizes.
3. Add it to `/ui` (`client/src/features/uiPreview/UiPreviewPage.jsx`) and to the tables above.

Need another shadcn/ui component? Its command also installs packages we don't use (`next-themes`, `cn`,
separate `@radix-ui/*`), so don't run it in `client/`. Copy the JavaScript version in, import from
`radix-ui` and `@/lib/utils`, and change its hover colour from `accent` to `gray-100`: here `accent` is amber.
