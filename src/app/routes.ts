import type { RouteObject } from 'react-router';
import { LoginPage } from '@/features/auth';
import { PrivacyPage, TermsPage } from '@/features/help';
import { SettingsPage } from '@/features/settings';
import { AppLayout } from './layout/app-layout';
import { PublicLayout } from './layout/public-layout';
import { NotFoundPage } from './not-found-page';
import { WorkspacePage } from './workspace-page';

export const routes: RouteObject[] = [
  {
    id: 'public',
    Component: PublicLayout,
    children: [
      { path: 'login', Component: LoginPage },
      { path: 'privacy', Component: PrivacyPage },
      { path: 'terms', Component: TermsPage },
    ],
  },
  {
    // E03-S02-T03 adds the session check (redirect to /login) as this group's loader.
    id: 'protected',
    Component: AppLayout,
    children: [
      { index: true, Component: WorkspacePage },
      { path: 'settings', Component: SettingsPage },
    ],
  },
  { path: '*', Component: NotFoundPage },
];

// UI design system §5: the component gallery exists only in dev builds. Vite replaces
// `import.meta.env.DEV` with `false` in production, so this branch and its chunk are dropped.
if (import.meta.env.DEV) {
  routes.push({
    path: '/__ui',
    lazy: async () => ({ Component: (await import('./gallery/gallery-page')).GalleryPage }),
  });
}
