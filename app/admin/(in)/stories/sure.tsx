'use client';

/** A button that asks first. */
export function Sure({ ask, children }: { ask: string; children: React.ReactNode }) {
  return <button className="plain danger" onClick={(e) => confirm(ask) || e.preventDefault()}>{children}</button>;
}
