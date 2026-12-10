import { LayoutDashboard, PanelLeftClose, PanelLeftOpen, Settings } from 'lucide-react';
import { m } from 'motion/react';
import { useState } from 'react';
import { NavLink } from 'react-router';
import { cn } from '@/ui/cn';
import { IconSwap } from '@/ui/motion/morph-icon';
import { spring } from '@/ui/motion/tokens';
import { Button } from '@/ui/primitives/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/primitives/tooltip';

const LINKS = [
  { to: '/', label: 'Workspace', icon: LayoutDashboard, end: true },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
] as const;

/**
 * M-10: desktop side nav collapses to an icon rail. Motion `layout` animates the size change
 * with transforms, so a click mid-motion reverses it smoothly.
 */
export function SideNav() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <m.nav
      layout
      transition={spring.smooth}
      aria-label="Main"
      className={cn(
        'hidden shrink-0 flex-col gap-1 border-r border-border bg-surface p-2 md:flex',
        collapsed ? 'w-14' : 'w-56',
      )}
    >
      <NavLinks collapsed={collapsed} />
      <m.div layout="position" className="mt-auto">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
          onClick={() => setCollapsed((c) => !c)}
        >
          <IconSwap swapKey={collapsed ? 'open' : 'close'}>
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          </IconSwap>
        </Button>
      </m.div>
    </m.nav>
  );
}

export function NavLinks({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <ul className="flex flex-col gap-1">
      {LINKS.map(({ to, label, icon: Icon, end }) => {
        const link = (
          <NavLink
            to={to}
            end={end}
            aria-label={collapsed ? label : undefined}
            {...(onNavigate && { onClick: onNavigate })}
            className={({ isActive }) =>
              cn(
                'flex h-9 items-center gap-3 rounded-md px-2.5 text-sm outline-none hover:bg-surface-2 focus-visible:ring-[3px] focus-visible:ring-ring/60',
                isActive ? 'bg-accent-soft text-fg' : 'text-muted-foreground',
              )
            }
          >
            <m.span layout="position" className="flex">
              <Icon className="size-4 shrink-0" aria-hidden />
            </m.span>
            {!collapsed && (
              <m.span layout="position" className="truncate">
                {label}
              </m.span>
            )}
          </NavLink>
        );
        return (
          <li key={to}>
            {collapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right">{label}</TooltipContent>
              </Tooltip>
            ) : (
              link
            )}
          </li>
        );
      })}
    </ul>
  );
}
