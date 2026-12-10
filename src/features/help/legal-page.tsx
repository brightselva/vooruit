import type { ReactNode } from 'react';

/** Shared frame for the privacy and terms pages. Full texts land in E03-S03-T03. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {children}
      <p className="text-sm text-muted-foreground">The full text is published before launch.</p>
    </article>
  );
}
