import { Settings } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/ui/primitives/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/ui/primitives/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/ui/primitives/dropdown-menu';
import { Input } from '@/ui/primitives/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/primitives/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/primitives/tooltip';
import { GallerySection } from './gallery-section';

const TRADES = [
  { id: 'T1', side: 'Buy', instrument: 'EURUSD', pnl: 42.5 },
  { id: 'T2', side: 'Sell', instrument: 'XAUUSD', pnl: -18.2 },
];

export function PrimitiveGallery() {
  return (
    <GallerySection id="primitives" title="Primitives (shadcn/ui, restyled) · M-01 press on every button">
      <div className="flex flex-wrap items-center gap-2">
        <Button>Primary</Button>
        <Button variant="buy">Buy</Button>
        <Button variant="sell">Sell</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Delete</Button>
        <Button variant="link">Link</Button>
        <Button size="icon" variant="outline" aria-label="Settings">
          <Settings />
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Input aria-label="Lots" placeholder="0.10" className="w-32 font-mono" />
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Finish session?</DialogTitle>
              <DialogDescription>Open positions close at the last price.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button>Finish</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline">Hover for tooltip</Button>
          </TooltipTrigger>
          <TooltipContent>Spread 1.2 pips</TooltipContent>
        </Tooltip>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem>Export JSON</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="outline" onClick={() => toast('Session saved')}>
          Show toast
        </Button>
      </div>

      <Table className="mt-4">
        <TableHeader>
          <TableRow>
            <TableHead>Trade</TableHead>
            <TableHead>Side</TableHead>
            <TableHead>Instrument</TableHead>
            <TableHead className="text-right">Net P/L</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {TRADES.map((t) => (
            <TableRow key={t.id}>
              <TableCell>{t.id}</TableCell>
              <TableCell>{t.side}</TableCell>
              <TableCell>{t.instrument}</TableCell>
              <TableCell className={`text-right font-mono ${t.pnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                {t.pnl.toFixed(2)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </GallerySection>
  );
}
