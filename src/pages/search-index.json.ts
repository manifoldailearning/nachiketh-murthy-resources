import { getAllVideos, plainSummary } from '../lib/videos';
import { TOPICS } from '../config/topics';

const topicName = new Map(TOPICS.map((t) => [t.slug, t.name]));

export function GET() {
  const data = getAllVideos().map((v) => ({
    s: v.slug,
    t: v.title,
    d: plainSummary(v.description).slice(0, 400),
    k: [
      ...v.topics.map((t) => topicName.get(t)),
      ...v.series.map((s) => s.title),
      ...v.tags,
      ...v.ytTags,
      v.type === 'short' ? 'short' : v.type === 'live' ? 'live session' : '',
    ]
      .filter(Boolean)
      .join(' | '),
  }));
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
}
