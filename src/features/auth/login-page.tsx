import { Button } from '@/ui/primitives/button';

/** Google sign-in (Identity Services + One Tap) and the "what we store" notice land in E03-S02. */
export function LoginPage() {
  return (
    <section className="mx-auto max-w-sm pt-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Replay the market. Practise for free.</h1>
      <p className="mt-3 text-muted-foreground">
        Pick an instrument, replay history bar by bar and place simulated trades.
      </p>
      <Button size="lg" className="mt-8 w-full" disabled>
        Sign in with Google
      </Button>
      <p className="mt-3 text-xs text-muted-foreground">Sign-in is not available yet.</p>
    </section>
  );
}
