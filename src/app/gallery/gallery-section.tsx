import type { ReactNode } from 'react';

export function GallerySection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} data-testid={id} className="rounded-lg border border-border bg-surface p-4">
      <h2 id={id} className="mb-4 text-sm font-medium text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}
