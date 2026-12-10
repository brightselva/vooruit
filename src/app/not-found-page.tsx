import { Link } from 'react-router';
import { Button } from '@/ui/primitives/button';

export function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-muted-foreground">This address doesn’t exist.</p>
        <Button asChild className="mt-6">
          <Link to="/">Back to Vooruit</Link>
        </Button>
      </div>
    </main>
  );
}
