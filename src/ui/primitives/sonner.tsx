import type { CSSProperties } from 'react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

const toasterStyle = {
  '--normal-bg': 'var(--surface-2)',
  '--normal-text': 'var(--text)',
  '--normal-border': 'var(--border)',
  '--border-radius': 'var(--radius)',
} as CSSProperties;

function Toaster(props: ToasterProps) {
  return <Sonner theme="dark" className="toaster group" style={toasterStyle} {...props} />;
}

export { Toaster };
