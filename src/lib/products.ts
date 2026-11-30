import { PRODUCTS, DEFAULT_PRODUCTS, type Product } from '../config/products';
import { getTopics, type Video } from './videos';

const byId = new Map(PRODUCTS.map((p) => [p.id, p]));

/**
 * Rank products for a set of topics (+ optional text such as a title).
 * Specific topics (fewer videos) count more than broad ones, so a RAG video
 * leads with Production RAG rather than the general bootcamp.
 */
export function productsFor(topics: string[], text = '', limit = 3): Product[] {
  const counts = new Map(getTopics().map((t) => [t.slug, t.count]));
  const scored = PRODUCTS.map((p) => {
    // Best single topic match dominates; extra matches add a little.
    const hits = topics
      .map((t) => {
        const idx = p.topics.indexOf(t);
        if (idx === -1) return 0;
        const specificity = 1 / Math.log2((counts.get(t) ?? 100) + 2);
        return specificity * 10 * (idx === 0 ? 1.5 : 1);
      })
      .filter((x) => x > 0)
      .sort((a, b) => b - a);
    let score = hits.length ? hits[0] + 0.2 * hits.slice(1).reduce((a, b) => a + b, 0) : 0;
    if (p.match && text && p.match.test(text)) score += 1.5;
    if (score > 0) score += (p.weight ?? 0) * 0.3;
    return { p, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);

  const out = scored.slice(0, limit);
  // Keep the flagship in view on any Agentic AI content.
  const flagship = byId.get('enterprise-mastery')!;
  if (limit >= 2 && !out.includes(flagship) && topics.some((t) => flagship.topics.includes(t))) {
    if (out.length >= limit) out.pop();
    out.push(flagship);
  }
  for (const id of DEFAULT_PRODUCTS) {
    if (out.length >= limit) break;
    const p = byId.get(id)!;
    if (!out.includes(p)) out.push(p);
  }
  return out;
}

/** News-led videos (layoffs etc.) get the community link only — no product push. */
export const NEWS_LED = /layoff|laid off|job cuts|fired|redundan|hiring freeze/i;

/** Interview videos always lead with the Interview Playbook — it is the entry course they sell best. */
export const INTERVIEW_LED = /\binterview/i;
export const NVIDIA_LED = /nvidia|\bncp\b|\bnca\b|nca-genl|ncp-aai/i;
const NCA_GENL = /nca|genl|associate|generative ai (with )?llms?|gen ai llm/i;

export function productsForVideo(v: Video, limit = 3) {
  if (NEWS_LED.test(v.title)) return [];
  const ranked = productsFor(v.topics, `${v.title} ${v.series.map((s) => s.title).join(' ')}`, limit);
  // NVIDIA exam videos lead with that exam's prep course; interview videos with the Interview Playbook.
  const leadId = NVIDIA_LED.test(v.title)
    ? (NCA_GENL.test(v.title) ? 'nca-genl' : 'ncp-aai')
    : INTERVIEW_LED.test(v.title) ? 'interview-playbook' : null;
  if (!leadId) return ranked;
  const lead = byId.get(leadId)!;
  return [lead, ...ranked.filter((p) => p !== lead)].slice(0, limit);
}

export function productsForVideos(videos: Video[], limit = 3) {
  const tally = new Map<string, number>();
  for (const v of videos) for (const t of v.topics) tally.set(t, (tally.get(t) ?? 0) + 1);
  const topics = [...tally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t]) => t);
  return productsFor(topics, videos.slice(0, 20).map((v) => v.title).join(' '), limit);
}
