/**
 * Build-time plan for scripts/youtube_enrich.py: what to add to each YouTube video
 * (site link, keyword line, tags, relevant programme links). Removed from dist before deploy.
 */
import { SITE } from '../config/site';
import { getAllVideos, getTopics, type Video } from '../lib/videos';
import { productsForVideo, NEWS_LED } from '../lib/products';
import { TOPICS } from '../config/topics';
import { COMMUNITY } from '../config/products';
import { absUrl } from '../config/site';

const PRIORITY = [
  'nvidia-ncp-aai', 'claude-code', 'forward-deployed-engineer', 'langgraph-and-mcp', 'rag', 'evals-and-testing',
  'agent-memory', 'agent-ops', 'ai-governance-and-safety', 'agentic-ai-interview-prep', 'ai-system-design',
  'agent-patterns-and-tools', 'mlops', 'machine-learning-and-data-science', 'genai-and-llms', 'agentic-ai-projects',
  'production-agents', 'ai-career-transition', 'certifications', 'agentic-ai',
];

function primaryTopic(v: Video) {
  const agentic = /agent|agentic|llm|rag\b/i.test(v.title);
  const ok = (slug: string) => !(agentic && (slug === 'mlops' || slug === 'machine-learning-and-data-science'));
  const byTitle = PRIORITY.find((s) => v.topics.includes(s) && ok(s) && TOPICS.find((t) => t.slug === s)!.match.test(v.title));
  const any = byTitle ?? PRIORITY.find((s) => v.topics.includes(s) && ok(s)) ?? 'agentic-ai';
  return TOPICS.find((t) => t.slug === any)!;
}

const ytUtm = (url: string, videoId: string, campaign: string) => {
  const u = new URL(url);
  u.searchParams.set('utm_source', 'youtube');
  u.searchParams.set('utm_medium', 'description');
  u.searchParams.set('utm_campaign', campaign);
  u.searchParams.set('utm_content', videoId);
  return u.toString();
};

export function GET() {
  const counts = new Map(getTopics().map((t) => [t.slug, t.count]));
  const plan = getAllVideos().map((v) => {
    const topic = primaryTopic(v);
    const newsLed = NEWS_LED.test(v.title);
    // One best-fit programme; a second only if it is the flagship or shares this video's main topic.
    const ranked = newsLed ? [] : productsForVideo(v, 2);
    const products = ranked.filter(
      (p, i) => i === 0 || (v.type !== 'short' && (p.id === 'enterprise-mastery' || p.topics.includes(topic.slug))),
    );
    return {
      id: v.youtubeId,
      type: v.type,
      title: v.title,
      views: v.views ?? 0,
      page: absUrl(`/videos/${v.slug}/`),
      topic: topic.slug,
      topicSize: counts.get(topic.slug) ?? 0,
      seoLabel: topic.seoLabel,
      keywords: topic.keywords,
      newsLed,
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        url: ytUtm(p.url, v.youtubeId, p.id),
        // Bare URLs that, if already in the description, mean this product is already linked.
        matchUrls: [new URL(p.url).host + new URL(p.url).pathname.replace(/\/$/, ''), ...(p.id === 'enterprise-mastery' ? ['bootcamp.nachiketh.in'] : []), ...(p.id === 'interview-playbook' ? ['interview.nachiketh.in'] : [])],
      })),
      community: COMMUNITY.url,
      workshop: newsLed ? null : ytUtm(SITE.workshops, v.youtubeId, 'workshop'),
    };
  });
  return new Response(JSON.stringify(plan), { headers: { 'Content-Type': 'application/json' } });
}
