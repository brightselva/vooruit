import { RouterProvider } from 'react-router/dom';
import { MotionProvider } from '@/ui/motion/motion-provider';
import { Toaster } from '@/ui/primitives/sonner';
import { TooltipProvider } from '@/ui/primitives/tooltip';
import { router } from './router';

export function App() {
  return (
    <MotionProvider>
      <TooltipProvider delayDuration={300}>
        <RouterProvider router={router} />
        <Toaster position="bottom-right" />
      </TooltipProvider>
    </MotionProvider>
  );
}
