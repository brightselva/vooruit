import { Link, Outlet } from 'react-router';
import { Logo } from './logo';

export function PublicLayout() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-6">
      <header className="flex h-16 items-center">
        <Link to="/login" className="rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60">
          <Logo />
        </Link>
      </header>
      <main className="flex-1 py-8">
        <Outlet />
      </main>
      <footer className="flex gap-4 py-6 text-sm text-muted-foreground">
        <Link to="/privacy" className="hover:text-fg">
          Privacy
        </Link>
        <Link to="/terms" className="hover:text-fg">
          Terms
        </Link>
      </footer>
    </div>
  );
}
