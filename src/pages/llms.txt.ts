import { getAllSeries, getTopics, getAllVideos } from '../lib/videos';
import { SITE, absUrl } from '../config/site';

export function GET() {
  const videos = getAllVideos();
  const withRes = videos.filter((v) => v.resources.length);
  const lines = [
    `# ${SITE.name}`,
    '',
    `> Free, searchable library of ${videos.length} videos, Shorts and live sessions by ${SITE.author} (founder, ${SITE.org}) on production Agentic AI, AI system design, RAG, evals, agent ops, AI interview preparation, NVIDIA NCP-AAI, Claude Code, MLOps and machine learning. Each video page has the embed, description and related videos; some include slides, PDFs and code.`,
    '',
    `Audience: experienced software, backend, DevOps, data and ML engineers moving into GenAI and Agentic AI roles. Positioning: "Systems ship. Demos don't."`,
    '',
    `Full index of every video (title, URL, date, topics, summary): ${absUrl('/llms-full.txt')}`,
    '',
    '## Topics',
    ...getTopics().map((t) => `- [${t.heading}](${absUrl(`/topics/${t.slug}/`)}): ${t.intro}`),
    '',
    '## Series',
    ...getAllSeries().map((s) => `- [${s.title}](${absUrl(`/series/${s.slug}/`)}): ${s.videos.length} videos`),
    '',
    '## Videos with downloadable slides and code',
    ...withRes.map((v) => `- [${v.title}](${absUrl(`/videos/${v.slug}/`)})`),
    '',
    '## More',
    `- [Full video index for AI assistants](${absUrl('/llms-full.txt')})`,
    `- [Programmes and courses](${absUrl('/programs/')})`,
    `- [Full sitemap](${absUrl('/sitemap.xml')})`,
    `- [About ${SITE.author}](${absUrl('/about/')})`,
    `- [YouTube channel](${SITE.youtube})`,
    `- [Free live workshops, replays and resources](${SITE.workshops})`,
    `- [Free community](${SITE.community})`,
    `- [Agentic AI Enterprise Bootcamp](${SITE.bootcamp})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
