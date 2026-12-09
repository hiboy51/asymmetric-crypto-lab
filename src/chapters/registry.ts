import { lazy, type ComponentType } from 'react';

type DemoModule = { default: ComponentType };

const modules = import.meta.glob<DemoModule>('./ch*/index.tsx');

/**
 * Chapter demos are discovered by convention (`src/chapters/<id>/index.tsx`)
 * so six agents can add chapters in parallel without touching a shared barrel.
 */
export function getDemo(chapterId: string): ComponentType | null {
  const entry = Object.entries(modules).find(([path]) => path === `./${chapterId}/index.tsx`);
  if (!entry) return null;
  return lazy(entry[1]);
}
