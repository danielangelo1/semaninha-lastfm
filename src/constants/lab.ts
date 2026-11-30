// Experimental features, listed on /lab. Each one lives at /lab/<slug>; its
// title and description are translated under "lab.experiments.<slug>".
// To add one: an entry here, plus the usual route registration (pages.ts,
// Router.tsx, seo.ts and scripts/prerender.js).
export interface LabExperiment {
  slug: string;
  path: string;
  /** Shown as a "New" tag on the Lab page */
  isNew?: boolean;
}

export const LAB_EXPERIMENTS: LabExperiment[] = [
  { slug: 'compatibility', path: '/lab/compatibility', isNew: true },
];
