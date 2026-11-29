/** Data for the nachiketh.in homepage (built daily from this feed). */
import { getAllVideos, getAllSeries, getTopics, formatDuration, thumb, metaDescription } from '../lib/videos';
import { PRODUCTS, COMMUNITY } from '../config/products';
import { absUrl } from '../config/site';

const FEATURED_TOPICS = [
  'agentic-ai', 'ai-system-design', 'evals-and-testing', 'rag', 'production-agents',
  'agentic-ai-interview-prep', 'forward-deployed-engineer', 'nvidia-ncp-aai',
];

export function GET() {
  const videos = getAllVideos();
  const topics = getTopics();
  const latest = videos
    .filter((v) => v.type !== 'short' && v.date && !v.dateApprox)
    .slice(0, 6)
    .map((v) => ({
      title: v.title,
      url: absUrl(`/videos/${v.slug}/`),
      thumb: thumb(v.youtubeId, 'mq'),
      date: v.date,
      duration: formatDuration(v.duration),
      summary: metaDescription(v),
    }));
  const feed = {
    updated: new Date().toISOString(),
    stats: {
      videos: videos.length,
      longform: videos.filter((v) => v.type === 'video').length,
      shorts: videos.filter((v) => v.type === 'short').length,
      live: videos.filter((v) => v.type === 'live').length,
      series: getAllSeries().length,
      views: videos.reduce((n, v) => n + (v.views ?? 0), 0),
      withDownloads: videos.filter((v) => v.resources.length).length,
    },
    topics: FEATURED_TOPICS.map((slug) => topics.find((t) => t.slug === slug))
      .filter(Boolean)
      .map((t) => ({ name: t!.name, heading: t!.heading, intro: t!.intro, url: absUrl(`/topics/${t!.slug}/`), count: t!.count })),
    latest,
    products: PRODUCTS.map((p) => ({ id: p.id, name: p.name, kind: p.kind, pitch: p.pitch, cta: p.cta, url: p.url })),
    community: COMMUNITY,
  };
  return new Response(JSON.stringify(feed), { headers: { 'Content-Type': 'application/json' } });
}
