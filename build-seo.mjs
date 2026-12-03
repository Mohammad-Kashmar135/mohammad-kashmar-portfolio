import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const base = 'https://mohammad-kashmar135.github.io/mohammad-kashmar-portfolio/';
const googleVerification = 'a4zNz0g5AciCLm1_CR7cFnxZ_HLac3fSTJZVtavD25Y';
let html = await readFile('index.html', 'utf8');
const data = html.slice(html.indexOf('const I18N ='), html.indexOf('let currentTheme ='));
const fullStack = html.slice(html.indexOf('function buildFullStackStage()'), html.indexOf('/* --- DOMAIN 2:'));
const content = JSON.parse(runInNewContext(data + `
  const currentLang = 'en';
  const t = key => I18N.en[key] || key;
  ${fullStack}
  JSON.stringify({ articles: ARTICLES, conferences: CONFERENCES, stage: buildFullStackStage() });
`, {}, { timeout: 1000 }));
const escape = text => String(text).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[char]);
const person = {
  '@type': 'Person', '@id': base + '#person',
  name: 'Mohammad Bassam Kashmar',
  alternateName: ['محمد بسام قشمر', 'Mohammad Kashmar', 'Kashmar, Mohammad Bassam'],
  url: base, image: base + 'profile-avatar.jpg',
  jobTitle: 'Full-Stack Developer',
  description: 'Full-stack web and mobile developer, data analyst, and academic researcher based in Hama, Syria.',
  sameAs: [
    'https://github.com/Mohammad-Kashmar135',
    'https://www.linkedin.com/in/mohammad-kashmar-623baa220',
    'https://orcid.org/0009-0005-0914-3678',
  ],
};
const jsonLd = graph => '<script type="application/ld+json">' +
  JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c') + '</script>';
const description = 'Mohammad Bassam Kashmar (محمد بسام قشمر) — full-stack web and mobile developer, data analyst and researcher. Explore projects, publications and conferences.';
function metadata(title, description, url, graph) {
  return `<!-- SEO:START -->
<meta name="google-site-verification" content="${googleVerification}">
<meta name="description" content="${escape(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${base}profile-avatar.jpg">
<meta property="og:image:alt" content="Mohammad Bassam Kashmar">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${base}profile-avatar.jpg">
${jsonLd(graph)}
<!-- SEO:END -->`;
}
const title = 'Mohammad Bassam Kashmar | Full-Stack Developer & Researcher';
html = html.replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>');
const homeMetadata = metadata(title, description, base, [
  person,
  {'@type':'ProfilePage','@id':base+'#profile',url:base,name:title,
    mainEntity:{'@id':person['@id']},inLanguage:'en',
    relatedLink:base+'publications.html'},
]);
if (html.includes('<!-- SEO:START -->')) {
  html = html.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, () => homeMetadata);
} else {
  html = html.replace('</title>', '</title>\n' + homeMetadata);
}
html = html.replace(/(<section id="content-stage"[^>]*>)[\s\S]*?(<\/section>)/,
  (_, start, end) => start + content.stage.replace(/[\t ]+$/gm, '') + end);
await writeFile('index.html', html);

const publicationUrl = base + 'publications.html';
const works = [...content.articles, ...content.conferences];
const worksSchema = works.map((work, index) => ({
  '@type': index < content.articles.length ? 'ScholarlyArticle' : 'CreativeWork',
  '@id': publicationUrl + '#work-' + (index + 1),
  name:work.title, url:work.url,
  author:{'@id':person['@id']},
  description:work.journal || work.venue,
  inLanguage:'en',
}));
const publicationTitle = 'Publications & Conferences | Mohammad Bassam Kashmar';
const publicationDescription = 'Journal articles and conference abstracts co-authored by Mohammad Bassam Kashmar, with publisher links and academic profile information.';
const publicationMetadata = metadata(publicationTitle, publicationDescription, publicationUrl, [
  person, ...worksSchema,
  {'@type':'CollectionPage',url:publicationUrl,name:publicationTitle,about:{'@id':person['@id']},
    mainEntity:{'@type':'ItemList',numberOfItems:works.length,itemListElement:worksSchema.map((work,i)=>({
      '@type':'ListItem',position:i+1,item:{'@id':work['@id']},
    }))}},
]);
const externalIcon = '<svg class="publication-external-icon" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 3H3v10h10v-2M8 3h5v5M7 9l6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function cards(items, offset = 0) {
  return items.map((item, i) => `<li id="work-${offset+i+1}" class="glass-card glass-interactive publication-card">
<div class="publication-card-top"><span class="publication-number" aria-hidden="true">${String(offset+i+1).padStart(2,'0')}</span>
<span class="publication-year" dir="ltr">${escape(item.year)}</span></div>
<h3 lang="en" dir="ltr">${escape(item.title)}</h3>
<p class="publication-venue" lang="en" dir="ltr">${escape(item.journal || item.venue)}</p>
<p class="publication-role" data-i18n="contributor">Co-author / contributor</p>
<div class="publication-links"><a class="profile-link" href="${escape(item.url)}" rel="noopener" target="_blank"><span data-i18n="source">View original source</span>${externalIcon}</a>
${item.abstract ? '<a class="profile-link" href="'+escape(item.abstract)+'" rel="noopener" target="_blank"><span data-i18n="abstract">Published abstract</span>'+externalIcon+'</a>' : ''}</div>
</li>`).join('\n');
}
const theme = html.match(/<style>([\s\S]*?)<\/style>/)[1];
// Reuse the portfolio's real navigation and theme so future visual edits stay in sync.
const navigation = html.match(/<header class="sticky[\s\S]*?<\/header>/)[0]
  .replace('<button type="button" onclick="window.scrollTo({top:0, behavior:\'smooth\'})"', '<a href="./"')
  .replace('</button>', '</a>');
const template = await readFile('templates/publications.html', 'utf8');
const years = works.map(work => Number(work.year));
const values = {
  TITLE:escape(publicationTitle), METADATA:publicationMetadata, THEME:theme, NAVIGATION:navigation,
  ARTICLES:cards(content.articles), CONFERENCES:cards(content.conferences,content.articles.length),
  ARTICLE_COUNT:content.articles.length, CONFERENCE_COUNT:content.conferences.length,
  YEARS:Math.min(...years)+'–'+Math.max(...years),
  EXTERNAL_ICON:externalIcon,
};
await writeFile('publications.html', template.replace(/@@([A-Z_]+)@@/g, (_, key) => {
  if (!(key in values)) throw new Error('Unknown publication template token: '+key);
  return values[key];
}));
await writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${base}</loc></url>
  <url><loc>${publicationUrl}</loc></url>
</urlset>\n`);
console.log('Built profile metadata, static project content, publication page and sitemap.');
