// GET /api/lab -> { images: [{ id, title, src, full }] }
// Lists the pictures in one link-shared Google Drive folder ("Website Image Lab"),
// newest first, so anything saved there shows up on /play by itself.
// The folder is public by link, so no key is needed. If Google ever changes the
// listing page, set GOOGLE_API_KEY and the official Drive API is used instead.
const FOLDER = process.env.LAB_FOLDER_ID || '1tp7EVtVBGv4rYtuxAX5dvyr-2pvBX0AB';
const LIMIT = 48;

const decode = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** File names become captions, unless they are the kind a tool makes up. */
export function caption(name) {
  const t = name.replace(/\.(png|jpe?g|webp|gif|avif)$/i, '').replace(/[_]+/g, ' ').replace(/\s*\(\d+\)$/, '').trim();
  return /^(gemini[ -]?generated|chatgpt image|dall|img|image|screenshot|untitled|download|photo|unnamed)\b/i.test(t) || /[a-z0-9]{16,}/i.test(t) || /^[\d\s.-]+$/.test(t) ? '' : t;
}

async function viaApi(key) {
  const q = new URLSearchParams({ q: `'${FOLDER}' in parents and mimeType contains 'image/' and trashed = false`, orderBy: 'createdTime desc', pageSize: String(LIMIT), fields: 'files(id,name)', key });
  const r = await fetch(`https://www.googleapis.com/drive/v3/files?${q}`);
  if (!r.ok) throw new Error(`drive api ${r.status}`);
  return (await r.json()).files.map(f => ({ id: f.id, name: f.name }));
}

export function parse(html) {
  return html.split('class="flip-entry"').slice(1).map(e => ({
    id: e.match(/id="entry-([\w-]+)"/)?.[1] ?? e.match(/\/d\/([\w-]+)/)?.[1],
    name: decode(e.match(/flip-entry-title">([^<]*)</)?.[1] ?? ''),
    image: /image\/(png|jpe?g|webp|gif|avif)/i.test(e) || /\.(png|jpe?g|webp|gif|avif)</i.test(e),
    when: e.match(/flip-entry-last-modified"><div>([^<]*)</)?.[1] ?? ''
  })).filter(f => f.id && f.image);
}

// The listing shows a time for today's files and a date for older ones.
const age = w => (/:/.test(w) ? Date.now() : Date.parse(/\d{4}|\/\d\d$/.test(w) ? w : `${w} ${new Date().getFullYear()}`) || 0);

async function viaPage() {
  const r = await fetch(`https://drive.google.com/embeddedfolderview?id=${FOLDER}`);
  if (!r.ok) throw new Error(`drive page ${r.status}`);
  return parse(await r.text()).map((f, i) => ({ ...f, i })).sort((a, b) => age(b.when) - age(a.when) || a.i - b.i).slice(0, LIMIT);
}

export default async function handler(req, res) {
  try {
    const files = process.env.GOOGLE_API_KEY ? await viaApi(process.env.GOOGLE_API_KEY) : await viaPage();
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=86400');
    res.status(200).json({ images: files.map(f => ({ id: f.id, title: caption(f.name), src: `https://lh3.googleusercontent.com/d/${f.id}=w720`, full: `https://lh3.googleusercontent.com/d/${f.id}=w2000` })) });
  } catch {
    // an empty wall is better than a broken one: the page simply hides the section
    res.setHeader('Cache-Control', 'public, s-maxage=30');
    res.status(200).json({ images: [] });
  }
}
