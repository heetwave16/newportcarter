export type RouteKey = 'home' | 'about' | 'lab' | 'writing' | 'studio' | 'contact';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ProjectItem {
  id: number;
  indexLabel: string; // e.g. 'N°01 / 17'
  title: string;
  year: string;
  tags: string[];
  isNew?: boolean;
  accent: string;
  secondaryAccent: string;
  logoType:
    | 'clay'
    | 'vana'
    | 'linear'
    | 'raycast'
    | 'daylight'
    | 'vercel'
    | 'cosmos'
    | 'chronicle'
    | 'fey'
    | 'nothing'
    | 'readcv'
    | 'diagram'
    | 'luma'
    | 'teenage'
    | 'runway'
    | 'arc'
    | 'studio';
  cardDark?: boolean;
  summary: string;
  role: string;
  client: string;
  metrics: string;
  previewStyle: 'mesh' | 'grid-ui' | 'terminal' | 'orbital' | 'editorial' | 'hardware';
}

export interface LabExperiment {
  id: number;
  code: string; // '01' .. '11'
  slug: string;
  title: string;
  tags: string[];
  year: string;
  isNew?: boolean;
  description: string;
  hint: string;
}

export interface AwardRecord {
  id: string;
  year: string;
  organization: string;
  recognition: string;
  project: string;
  tags: string[];
}

export interface WorkRecord {
  id: string;
  period: string;
  company: string;
  role: string;
  location: string;
  summary: string;
  tags: string[];
}

export interface VinylTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  rpm: 33 | 45;
  labelColor: string;
}

export interface ArticleSection {
  id: string;
  number: string;
  heading: string;
  paragraphs: string[];
  pullQuote?: string;
}
