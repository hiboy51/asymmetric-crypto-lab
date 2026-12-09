import { lazy, type ComponentType } from 'react';

type DemoModule = { default: ComponentType };

const modules = import.meta.glob<DemoModule>('./ch*/index.tsx');

/**
 * Chapter demos are discovered by convention (`src/chapters/<id>/index.tsx`) so
 * six agents can add chapters in parallel without touching a shared barrel.
 * The lazy components are created once, not per render, so React never remounts
 * a demo on unrelated state changes.
 */
const demos = new Map<string, ComponentType>(
  Object.entries(modules).map(([path, loader]) => {
    const id = path.slice(2, path.indexOf('/', 2));
    return [id, lazy(loader) as ComponentType];
  }),
);

export function getDemo(chapterId: string): ComponentType | null {
  return demos.get(chapterId) ?? null;
}

export function hasDemo(chapterId: string): boolean {
  return demos.has(chapterId);
}
