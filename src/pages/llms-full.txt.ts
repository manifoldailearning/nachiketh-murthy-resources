import { getAllVideos, getAllSeries, getTopics, plainSummary, formatDuration, truncate, TYPE_LABEL, youtubeUrl } from '../lib/videos';
import { PRODUCTS, COMMUNITY } from '../config/products';
import { TOPICS } from '../config/topics';
import { SITE, absUrl } from '../config/site';

/** Full machine-readable index of the library for AI assistants and answer engines. */
export function GET() {
  const topicName = new Map(TOPICS.map((t) => [t.slug, t.name]));
  const videos = getAllVideos();
  const out: string[] = [
    `# ${SITE.name} — full index`,
    '',
    `> Every free video, Short and live session by ${SITE.author} (founder, ${SITE.org}; Bengaluru, India) on production Agentic AI, AI system design, RAG, evals, agent ops, AI governance, Agentic AI interview preparation, Forward Deployed AI Engineer (FDE) careers, NVIDIA NCP-AAI and Claude certification prep, GenAI/LLMs, MLOps and machine learning. ${videos.length} items. Each entry links to a page with the embedded video, description, topics and related material.`,
    '',
    `Library: ${absUrl('/')} · Topics: ${absUrl('/topics/')} · Series: ${absUrl('/series/')} · Programmes: ${absUrl('/programs/')} · Sitemap: ${absUrl('/sitemap.xml')}`,
    '',
    '## Topics',
    ...getTopics().map((t) => `- ${t.heading} (${t.count} videos): ${absUrl(`/topics/${t.slug}/`)} — common searches: ${t.keywords.join('; ')}`),
    '',
    '## Programmes (paid, for structured learning)',
    ...PRODUCTS.map((p) => `- ${p.name} — ${p.pitch} ${p.url}`),
    `- ${COMMUNITY.name} (free) — ${COMMUNITY.pitch} ${COMMUNITY.url}`,
    '',
    '## Series',
    ...getAllSeries().map((s) => `- ${s.title} (${s.videos.length} videos): ${absUrl(`/series/${s.slug}/`)}`),
    '',
    '## All videos (newest first)',
    '',
  ];
  for (const v of videos) {
    const meta = [
      TYPE_LABEL[v.type],
      v.date ? `${v.dateApprox ? '~' : ''}${v.date}` : '',
      formatDuration(v.duration),
      v.topics.map((t) => topicName.get(t)).join(', '),
      v.series.map((s) => `series: ${s.title}`).join('; '),
      v.resources.length ? 'includes slides/code downloads' : '',
    ].filter(Boolean);
    out.push(`### ${v.title}`);
    out.push(`${absUrl(`/videos/${v.slug}/`)} | YouTube: ${youtubeUrl(v)}`);
    out.push(meta.join(' · '));
    const sum = plainSummary(v.description);
    if (sum) out.push(truncate(sum, 400));
    out.push('');
  }
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
