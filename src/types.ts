export type RouteKey = 'home' | 'about' | 'lab' | 'writing' | 'studio' | 'contact';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ProjectDecision {
  title: string;
  tradeoff: string;
  outcome: string;
}

export interface ProjectItem {
  id: number;
  slug: string;
  indexLabel: string; // e.g. 'N°01 / 07'
  title: string;
  year: string;
  studioTag: string; // e.g. 'HACKSTACK · 2026'
  tags: string[];
  isNew?: boolean;
  accent: string;
  secondaryAccent: string;
  logoType:
    | 'hackstack'
    | 'slate'
    | 'snugg'
    | 'wordcanvas'
    | 'filee'
    | 'pygamevault'
    | 'dcwrop'
    | 'studio';
  cardDark?: boolean;
  summary: string;
  role: string;
  client: string;
  metrics: string;
  repoUrl?: string;
  liveUrl?: string;
  stack: string[];
  architecture: string;
  decisions: [ProjectDecision, ProjectDecision];
  previewStyle: 'mesh' | 'grid-ui' | 'terminal' | 'orbital' | 'editorial' | 'hardware';
}

export interface LabInspectorSpec {
  formula: string;
  constants: Array<{ label: string; value: string }>;
  sourceFile: string;
  repoPath: string;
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
  inspector: LabInspectorSpec;
}

export interface AwardRecord {
  id: string;
  year: string;
  organization: string;
  recognition: string;
  project: string;
  tags: string[];
  url?: string;
}

export interface WorkRecord {
  id: string;
  period: string;
  company: string;
  role: string;
  location: string;
  summary: string;
  tags: string[];
  url?: string;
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

export interface ArticleIssue {
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  date: string;
  readTime: string;
  author: string;
  sections: ArticleSection[];
}

export interface SystemToastEvent {
  id: number;
  message: string;
  detail?: string;
  timestamp: string;
}
