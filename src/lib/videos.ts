import { existsSync } from 'node:fs';
import { join } from 'node:path';
import rawCurated from '../../videos.json';
import rawCatalog from '../data/catalog.json';
import { TOPICS, type Topic } from '../config/topics';
import linkMap from '../config/link-map.json';

const LINKS = (linkMap as { map: Record<string, string> }).map;
/** Point old course links (learn.manifoldailearning.com, manifoldailearning.in) at their current pages. */
export function updateLinks(text: string): string {
  return text.replace(/https?:\/\/[^\s)\]>"'\u201d]+/g, (url) => {
    const m = url.match(/^(.*?)([.,;:!]*)$/)!;
    const [core, trail] = [m[1], m[2]];
    const cut = core.search(/[?#]/);
    const base = cut === -1 ? core : core.slice(0, cut);
    const rest = cut === -1 ? '' : core.slice(cut);
    const next = LINKS[`https://${base.replace(/^https?:\/\//, '').replace(/\/$/, '')}`];
    return next ? next + rest + trail : url;
  });
}

export type VideoResourceType = 'pdf' | 'html' | 'code' | 'slides' | 'link' | 'text';
export type VideoResource = { label: string; type: VideoResourceType; url: string };
export type VideoType = 'video' | 'short' | 'live';
export type SeriesRef = { id: string; slug: string; title: string };

export type Video = {
  slug: string;
  youtubeId: string;
  title: string;
  type: VideoType;
  /** YYYY-MM-DD, or null when YouTube does not expose it publicly. */
  date: string | null;
  dateApprox: boolean;
  /** Used only for ordering. Equals `date` when known, otherwise estimated from upload order. */
  sortDate: string;
  duration: number | null;
  views: number | null;
  description: string;
  descriptionFile?: string;
  primaryCta?: { label: string; url: string };
  tags: string[];
  /** Keyword tags set on YouTube (search + structured data only). */
  ytTags: string[];
  topics: string[];
  series: SeriesRef[];
  resources: VideoResource[];
};

export type Series = {
  id: string;
  slug: string;
  title: string;
  videos: Video[];
};

type CatalogVideo = {
  id: string;
  slug: string;
  title: string;
  type: VideoType;
  published: string | null;
  dateApprox: boolean;
  duration: number | null;
  views: number | null;
  description: string;
  tags?: string[];
};
type CatalogPlaylist = { id: string; slug: string; title: string; videoIds: string[] };
type Catalog = { updated: string; playlists: CatalogPlaylist[]; videos: CatalogVideo[] };

type CuratedVideo = {
  slug: string;
  title: string;
  youtubeId: string;
  date: string;
  description: string;
  descriptionFile?: string;
  primaryCta?: { label: string; url: string };
  tags: string[];
  resources: VideoResource[];
};

const catalog = rawCatalog as unknown as Catalog;
const curated = (Array.isArray(rawCurated) ? rawCurated : []) as unknown as CuratedVideo[];

/** Placeholder uploads YouTube creates for scheduled/aborted streams. */
const PLACEHOLDER_TITLE = /^manifold ai learning'?s livestream$/i;

/** Series that are housekeeping rather than learning paths. */
const HIDDEN_SERIES = new Set(['course-trailer']);

const DAY = 86_400_000;
const toDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);

function estimateShortDates(list: CatalogVideo[]): Map<string, string> {
  // Shorts listings don't expose dates. We know the order (newest first) and a few
  // exact dates from RSS, so interpolate between known points for ordering only.
  const shorts = list.filter((v) => v.type === 'short');
  const out = new Map<string, string>();
  const anchors = shorts
    .map((v, i) => ({ i, t: v.published ? Date.parse(v.published) : NaN }))
    .filter((a) => !Number.isNaN(a.t));
  if (!anchors.length) return out;
  shorts.forEach((v, i) => {
    if (v.published) return out.set(v.id, v.published);
    const newer = [...anchors].reverse().find((a) => a.i < i);
    const older = anchors.find((a) => a.i > i);
    let t: number;
    if (newer && older) t = newer.t + ((older.t - newer.t) * (i - newer.i)) / (older.i - newer.i);
    else if (older) t = older.t + (older.i - i) * DAY;
    else t = (newer as { t: number; i: number }).t - (i - (newer as { i: number }).i) * 7 * DAY;
    out.set(v.id, toDate(t));
  });
  return out;
}

function topicsFor(text: string): string[] {
  return TOPICS.filter((t) => t.match.test(text)).map((t) => t.slug);
}

let cache: { videos: Video[]; series: Series[] } | null = null;
let titleCount: Map<string, number> | null = null;
let summaryCount: Map<string, number> | null = null;
const summaryKey = (v: Video) => plainSummary(v.description).slice(0, 140).toLowerCase();

const SEO_STOP = new Set(['tutorial', 'questions', 'prep', 'exam', 'course', '&', 'and', 'the', 'in', 'for']);
const SEO_PRIORITY = [
  'nvidia-ncp-aai', 'claude-code', 'forward-deployed-engineer', 'langgraph-and-mcp', 'rag', 'evals-and-testing',
  'agent-memory', 'agent-ops', 'ai-governance-and-safety', 'agentic-ai-interview-prep', 'ai-system-design',
  'agent-patterns-and-tools', 'mlops', 'machine-learning-and-data-science', 'genai-and-llms', 'agentic-ai-projects',
  'production-agents', 'ai-career-transition', 'certifications', 'agentic-ai',
];
const SEO_GENERIC = new Set(['ai', 'agentic', 'agent', 'agents', 'llm']);
const stripTags = (t: string) => t.replace(/\s*#[\p{L}\p{N}_]+/gu, '').replace(/\s+/g, ' ').trim();

/** Most specific topic's keyword label, when the YouTube title doesn't already contain it. */
function keywordSuffix(v: Video): string | null {
  // Judge by the video's own title only (series names and tags are too noisy for a page title),
  // picking topics in a fixed priority: specific tech/exams first, broad hubs last.
  const isAgentic = /agent|agentic|llm|rag\b/i.test(v.title);
  const topic = SEO_PRIORITY.map((slug) => TOPICS.find((t) => t.slug === slug)!)
    .filter(Boolean)
    .find(
      (t) =>
        v.topics.includes(t.slug) &&
        t.match.test(v.title) &&
        !(isAgentic && (t.slug === 'mlops' || t.slug === 'machine-learning-and-data-science')),
    );
  if (!topic) return null;
  const title = v.title.toLowerCase();
  // Skip when the title already carries the label's distinctive word(s); generic words like "AI" don't count.
  const distinctive = topic.seoLabel
    .toLowerCase()
    .split(/[\s&-]+/)
    .filter((w) => w && !SEO_STOP.has(w) && !SEO_GENERIC.has(w));
  const stem = (w: string) => (w.length >= 6 ? w.slice(0, 6) : w.replace(/s$/, ''));
  if (distinctive.length === 0 || distinctive.some((w) => title.includes(stem(w)))) return null;
  return topic.seoLabel;
}

/** Page <title>: keyword-tagged when the YouTube title lacks the topic keyword, disambiguated for duplicate uploads. */
export function pageTitle(v: Video): string {
  titleCount ??= getAllVideos().reduce((m, x) => m.set(x.title.toLowerCase(), (m.get(x.title.toLowerCase()) ?? 0) + 1), new Map());
  const dup = (titleCount.get(v.title.toLowerCase()) ?? 0) > 1;
  let tag = dup ? ` (${TYPE_LABEL[v.type]}${v.date ? `, ${formatDate(v)}` : ''})` : '';
  if (dup) {
    const twins = getAllVideos().filter(
      (x) => x.title.toLowerCase() === v.title.toLowerCase() && x.type === v.type && formatDate(x) === formatDate(v),
    );
    if (twins.length > 1) tag = tag.replace(/\)$/, `, part ${twins.findIndex((x) => x.slug === v.slug) + 1})`);
  }
  const kw = keywordSuffix(v);
  const base = `${stripTags(v.title) || v.title}${tag}`;
  if (kw && base.length + kw.length + 3 <= 85) return `${base} | ${kw}`;
  return `${base} | Nachiketh Murthy`;
}

function build() {
  if (cache) return cache;
  const curatedById = new Map(curated.map((c) => [c.youtubeId, c]));
  const est = estimateShortDates(catalog.videos);

  const playlists = catalog.playlists.filter((p) => !HIDDEN_SERIES.has(p.slug));
  const seriesByVideo = new Map<string, SeriesRef[]>();
  for (const p of playlists) {
    for (const id of p.videoIds) {
      const arr = seriesByVideo.get(id) ?? [];
      arr.push({ id: p.id, slug: p.slug, title: p.title });
      seriesByVideo.set(id, arr);
    }
  }

  const videos: Video[] = [];
  const seen = new Set<string>();
  for (const v of catalog.videos) {
    if (PLACEHOLDER_TITLE.test(v.title.trim())) continue;
    const c = curatedById.get(v.id);
    const series = seriesByVideo.get(v.id) ?? [];
    const tags = c?.tags ?? [];
    const title = c?.title ?? v.title;
    const date = c?.date ?? v.published ?? null;
    const haystack = `${title} ${tags.join(' ')} ${series.map((s) => s.title).join(' ')}`;
    videos.push({
      slug: c?.slug ?? v.slug,
      youtubeId: v.id,
      title,
      type: v.type,
      date,
      dateApprox: c ? false : v.dateApprox,
      sortDate: date ?? est.get(v.id) ?? '2000-01-01',
      duration: v.duration,
      views: v.views,
      description: stripEnrichment(updateLinks((v.description || c?.description || '').trim())),
      descriptionFile: c?.descriptionFile,
      primaryCta: c?.primaryCta,
      tags,
      ytTags: (v.tags ?? []).slice(0, 12),
      topics: topicsFor(haystack),
      series,
      resources: existingResources(c?.resources ?? []),
    });
    seen.add(v.id);
  }
  // Curated entries not (yet) in the catalog still get a page.
  for (const c of curated) {
    if (seen.has(c.youtubeId)) continue;
    videos.push({
      slug: c.slug,
      youtubeId: c.youtubeId,
      title: c.title,
      type: 'video',
      date: c.date,
      dateApprox: false,
      sortDate: c.date,
      duration: null,
      views: null,
      description: stripEnrichment(updateLinks(c.description)),
      descriptionFile: c.descriptionFile,
      primaryCta: c.primaryCta,
      tags: c.tags,
      ytTags: [],
      topics: topicsFor(`${c.title} ${c.tags.join(' ')}`),
      series: [],
      resources: existingResources(c.resources ?? []),
    });
  }
  videos.sort((a, b) => b.sortDate.localeCompare(a.sortDate));

  const byId = new Map(videos.map((v) => [v.youtubeId, v]));
  const series: Series[] = playlists
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      videos: p.videoIds.map((id) => byId.get(id)).filter((v): v is Video => Boolean(v)),
    }))
    .filter((s) => s.videos.length > 0);

  cache = { videos, series };
  return cache;
}

export function getAllVideos(): Video[] {
  return build().videos;
}
export function getVideoBySlug(slug: string): Video | undefined {
  return build().videos.find((v) => v.slug === slug);
}
export function getAllSeries(): Series[] {
  return build().series;
}
export function getSeriesBySlug(slug: string): Series | undefined {
  return build().series.find((s) => s.slug === slug);
}
export function getTopicVideos(slug: string): Video[] {
  return build().videos.filter((v) => v.topics.includes(slug));
}
let topicsCache: (Topic & { count: number })[] | null = null;
export function getTopics(): (Topic & { count: number })[] {
  topicsCache ??= TOPICS.map((t) => ({ ...t, count: getTopicVideos(t.slug).length })).filter((t) => t.count > 0);
  return topicsCache;
}
export function catalogUpdated(): string {
  return catalog.updated;
}

/** Related: neighbours in the same series first, then shared topics. */
export function getRelated(video: Video, limit = 8): Video[] {
  const out: Video[] = [];
  const add = (v?: Video) => {
    if (v && v.slug !== video.slug && !out.includes(v) && out.length < limit) out.push(v);
  };
  for (const ref of video.series) {
    const s = getSeriesBySlug(ref.slug);
    if (!s) continue;
    const i = s.videos.findIndex((v) => v.slug === video.slug);
    add(s.videos[i + 1]);
    add(s.videos[i - 1]);
  }
  const all = getAllVideos();
  const scored = all
    .filter((v) => v.slug !== video.slug && v.type === video.type)
    .map((v) => ({ v, score: v.topics.filter((t) => video.topics.includes(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.v.sortDate.localeCompare(a.v.sortDate));
  for (const { v } of scored) add(v);
  return out;
}

// ---------------------------------------------------------------- formatting
export function truncate(text: string, max = 160): string {
  const s = text.trim().replace(/\s+/g, ' ');
  if (s.length <= max) return s;
  return `${s.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

export function formatDuration(sec: number | null): string {
  if (!sec) return '';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

export function isoDuration(sec: number | null): string | undefined {
  if (!sec) return undefined;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s || (!h && !m) ? `${s}S` : ''}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function formatDate(v: Pick<Video, 'date' | 'dateApprox'>): string {
  if (!v.date) return '';
  const [y, m, d] = v.date.split('-').map(Number);
  return v.dateApprox ? `${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS[m - 1]} ${y}`;
}

export const TYPE_LABEL: Record<VideoType, string> = { video: 'Video', short: 'Short', live: 'Live session' };

/**
 * Lines the daily YouTube job adds (workshop and programme links, the library line, the
 * community line, the separator). The site shows its own rail for these, so they are
 * dropped from page text and meta descriptions.
 */
const ENRICH_LINE =
  /^(?:[🔴🎓🤝📚][^\n]*https?:\/\/\S*(?:utm_medium=description|resources\.nachiketh\.in\/videos\/|community\.nachiketh\.in)\S*|[^\n]{0,80}\| Free notes, slides & related videos: https?:\/\/resources\.nachiketh\.in\/\S*|─{6,})\s*$/u;

/** Drop links to files under /resources/ that aren't in public/ (they would 404). */
function existingResources(list: VideoResource[]): VideoResource[] {
  return list.filter((r) => !r.url.startsWith('/') || existsSync(join(process.cwd(), 'public', decodeURIComponent(r.url))));
}

export function stripEnrichment(text: string): string {
  return text
    .split('\n')
    .filter((l) => !ENRICH_LINE.test(l.trim()))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Clean description text for meta tags: no URLs, hashtags or emoji clutter. */
export function plainSummary(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|`)/g, '')
    .replace(/^\s*(#{1,6}|[-*•]|\d+\.)\s+/gm, '')
    .replace(/#[\p{L}\p{N}_]+/gu, '')
    .replace(/[👉🔗📌✅🚀🎯💡🔥⏱️📚🧠⚡️➡️👇]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function metaDescription(v: Video): string {
  const clean = plainSummary(v.description);
  summaryCount ??= getAllVideos().reduce((m, x) => m.set(summaryKey(x), (m.get(summaryKey(x)) ?? 0) + 1), new Map());
  const shared = (summaryCount.get(summaryKey(v)) ?? 0) > 1;
  if (clean.length >= 60 && !shared) return truncate(clean, 158);
  if (clean.length >= 60) return truncate(`${v.title}${v.date ? ` (${formatDate(v)})` : ''}: ${clean}`, 158);
  const kind = v.type === 'short' ? 'short video' : v.type === 'live' ? 'live session recording' : 'video';
  const topic = v.series[0]?.title ?? 'Agentic AI, GenAI and production AI engineering';
  const when = v.date ? ` Published ${formatDate(v)}.` : '';
  const name = pageTitle(v).replace(/ \| [^|]+$/, '');
  return truncate(`Watch "${name}" — a free ${kind} by Nachiketh Murthy from ${topic}.${when}`, 158);
}

export function thumb(id: string, size: 'mq' | 'hq' | 'sd' = 'mq') {
  return `https://i.ytimg.com/vi/${id}/${size}default.jpg`;
}

export function youtubeUrl(v: Video) {
  return v.type === 'short' ? `https://www.youtube.com/shorts/${v.youtubeId}` : `https://www.youtube.com/watch?v=${v.youtubeId}`;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Plain YouTube description → safe HTML with links and paragraphs. */
export function descriptionToHtml(text: string): string {
  const paras = text.replace(/\r\n/g, '\n').trim().split(/\n{2,}/);
  return paras
    .map((p) => {
      const html = escapeHtml(p)
        .replace(
          /(https?:\/\/[^\s<]+[^\s<.,;:!?)"'])/g,
          (u) => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\//, '')}</a>`,
        )
        .replace(/\n/g, '<br>');
      return `<p>${html}</p>`;
    })
    .join('\n');
}
