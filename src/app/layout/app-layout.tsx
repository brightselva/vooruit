import { CircleUser, Database } from 'lucide-react';
import { useState } from 'react';
import { Link, Outlet } from 'react-router';
import { LayoutMotion } from '@/ui/motion/motion-provider';
import { MorphIcon } from '@/ui/motion/morph-icon';
import { Button } from '@/ui/primitives/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/ui/primitives/dropdown-menu';
import { Sheet, SheetContent, SheetTitle } from '@/ui/primitives/sheet';
import { AccountBar } from './account-bar';
import { Logo } from './logo';
import { NavLinks, SideNav } from './side-nav';

/** UI design system §4: header · side nav · workspace · account bar. */
export function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  return (
    <LayoutMotion>
      <div className="grid h-dvh grid-rows-[auto_1fr_auto]">
        <header className="flex h-12 items-center gap-3 border-b border-border px-3">
          <Button
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            <MorphIcon name="menuClose" toggled={mobileNavOpen} />
          </Button>
          <Link to="/" className="rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60">
            <Logo />
          </Link>
          <span className="truncate text-sm text-muted-foreground">No session open</span>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            <Database className="size-3.5" aria-hidden />
            No data loaded
          </span>
          <UserMenu />
        </header>

        <div className="flex min-h-0">
          <SideNav />
          <main className="min-w-0 flex-1 overflow-auto">
            <Outlet />
          </main>
        </div>

        <AccountBar />
      </div>

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-64 p-3 pt-12">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <NavLinks collapsed={false} onNavigate={() => setMobileNavOpen(false)} />
        </SheetContent>
      </Sheet>
    </LayoutMotion>
  );
}

function UserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Account menu">
          <CircleUser />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel className="text-muted-foreground">Not signed in</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings">Settings</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
