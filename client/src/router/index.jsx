import { createBrowserRouter } from 'react-router';

import { Layout } from '@/components/Layout';
import { AuthRoot } from '@/features/auth/AuthRoot';
import { GuestOnly } from '@/features/auth/GuestOnly';
import { OwnProfile } from '@/features/auth/OwnProfile';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { NotFoundPage } from '@/features/notFound/NotFoundPage';

import { AppError } from './AppError';
import { AppLoading } from './AppLoading';

/** Loads a page's code only when someone opens it. A page is the default export of its file. */
const page = (load) => async () => ({ Component: (await load()).default });

// Every route in the app. Owner: the lead. Screens are built inside their feature folder, not here.
export const router = createBrowserRouter([
  {
    Component: AuthRoot,
    ErrorBoundary: AppError,
    HydrateFallback: AppLoading,
    children: [
      {
        Component: Layout,
        children: [
          { index: true, lazy: page(() => import('@/features/welcome/StartPage')) },
          { path: 'search', lazy: page(() => import('@/features/search/SearchPage')) },
          { path: 'papers/:id', lazy: page(() => import('@/features/papers/PaperPage')) },
          { path: 'u/:nickname', lazy: page(() => import('@/features/profile/ProfilePage')) },
          { path: 'leaderboard', lazy: page(() => import('@/features/leaderboard/LeaderboardPage')) },
          { path: 'books', lazy: page(() => import('@/features/books/BooksPage')) },
          { path: 'about', lazy: page(() => import('@/features/about/AboutPage')) },
          {
            Component: RequireAuth,
            children: [
              { path: 'upload', lazy: page(() => import('@/features/upload/UploadPage')) },
              { path: 'profile', Component: OwnProfile },
            ],
          },
          {
            Component: GuestOnly,
            children: [
              { path: 'signup', lazy: page(() => import('@/features/auth/SignUpPage')) },
              { path: 'login', lazy: page(() => import('@/features/auth/LogInPage')) },
            ],
          },
          // For the team: every shared component in every state (docs/COMPONENTS.md). Not linked in the app.
          { path: 'ui', lazy: page(() => import('@/features/uiPreview/UiPreviewPage')) },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
]);
