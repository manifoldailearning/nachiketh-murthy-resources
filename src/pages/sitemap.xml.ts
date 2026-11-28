import { getAllVideos, getAllSeries, getTopics, metaDescription, thumb, catalogUpdated } from '../lib/videos';
import { absUrl } from '../config/site';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export function GET() {
  const updated = catalogUpdated().slice(0, 10);
  const videos = getAllVideos();
  const urls: string[] = [];
  const page = (path: string, lastmod = updated, extra = '') =>
    urls.push(`<url><loc>${absUrl(path)}</loc><lastmod>${lastmod}</lastmod>${extra}</url>`);

  page('/');
  page('/topics/');
  page('/series/');
  page('/about/');
  for (const t of getTopics()) page(`/topics/${t.slug}/`);
  for (const s of getAllSeries()) page(`/series/${s.slug}/`);
  for (const v of videos) {
    const video = [
      `<video:thumbnail_loc>${thumb(v.youtubeId, 'hq')}</video:thumbnail_loc>`,
      `<video:title>${esc(v.title)}</video:title>`,
      `<video:description>${esc(metaDescription(v))}</video:description>`,
      `<video:player_loc>https://www.youtube.com/embed/${v.youtubeId}</video:player_loc>`,
      v.duration ? `<video:duration>${Math.min(v.duration, 28800)}</video:duration>` : '',
      v.date ? `<video:publication_date>${v.date}</video:publication_date>` : '',
      `<video:family_friendly>yes</video:family_friendly>`,
      `<video:uploader info="${absUrl('/about/')}">Nachiketh Murthy</video:uploader>`,
    ].join('');
    page(`/videos/${v.slug}/`, v.date && !v.dateApprox ? v.date : updated, `<video:video>${video}</video:video>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urls.join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
