import { getAllVideos, metaDescription, thumb } from '../lib/videos';
import { SITE, absUrl } from '../config/site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function GET() {
  const items = getAllVideos()
    .filter((v) => v.date && !v.dateApprox)
    .slice(0, 50)
    .map(
      (v) => `<item>
  <title>${esc(v.title)}</title>
  <link>${absUrl(`/videos/${v.slug}/`)}</link>
  <guid isPermaLink="true">${absUrl(`/videos/${v.slug}/`)}</guid>
  <pubDate>${new Date(`${v.date}T00:00:00Z`).toUTCString()}</pubDate>
  <description>${esc(metaDescription(v))}</description>
  <enclosure url="${thumb(v.youtubeId, 'hq')}" type="image/jpeg" length="0"/>
</item>`,
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(SITE.name)}</title>
  <link>${absUrl('/')}</link>
  <atom:link href="${absUrl('/rss.xml')}" rel="self" type="application/rss+xml"/>
  <description>New free videos on Agentic AI, AI system design, RAG, evals and interview prep from Nachiketh Murthy.</description>
  <language>en</language>
${items}
</channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
