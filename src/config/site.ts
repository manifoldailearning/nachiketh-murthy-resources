export const SITE = {
  name: 'Nachiketh Murthy — Free Agentic AI Resources',
  shortName: 'Manifold AI Learning Resources',
  org: 'Manifold AI Learning',
  author: 'Nachiketh Murthy',
  fullBaseUrl: 'https://resources.nachiketh.in',
  youtube: 'https://www.youtube.com/@manifoldailearning',
  bootcamp: 'https://bootcamp.nachiketh.in',
  community: 'https://community.nachiketh.in',
  workshops: 'https://manifoldailearning.com/workshops',
  website: 'https://manifoldailearning.com',
  home: 'https://nachiketh.in',
  instagram: 'https://www.instagram.com/nachikethai/',
  logo: '/logo.png',
} as const;

export const absUrl = (path: string) => `${SITE.fullBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
