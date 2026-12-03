import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const base = 'https://mohammad-kashmar135.github.io/mohammad-kashmar-portfolio/';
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
function cards(items, offset = 0) {
  return items.map((item, i) => `<li id="work-${offset+i+1}" class="glass-card">
<h3>${escape(item.title)}</h3>
<p>${escape(item.journal || item.venue)}</p>
<p>${escape(item.year)} · Co-author / contributor</p>
<a href="${escape(item.url)}" rel="noopener" target="_blank">View publisher or conference source</a>
${item.abstract ? '<p><a href="'+escape(item.abstract)+'" rel="noopener" target="_blank">Published abstract</a></p>' : ''}
</li>`).join('\n');
}
const theme = html.match(/<style>([\s\S]*?)<\/style>/)[1];
await writeFile('publications.html', `<!doctype html>
<html lang="en" dir="ltr" data-theme="light">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${publicationTitle}</title>
${publicationMetadata}
<link rel="stylesheet" href="./portfolio-fonts.css">
<style>${theme}
main{position:relative;max-width:62rem;margin:auto;padding:2rem 1rem}
h1{font-size:clamp(1.7rem,4vw,2.6rem);line-height:1.3}
h2{margin-top:2rem}h3{margin-top:0;font-size:1.1rem;line-height:1.5}
li{padding:1.3rem;margin-block:1rem;border-radius:1rem}
ol{padding-left:1.5rem}a{color:var(--accent-violet);text-underline-offset:.2em}
p{line-height:1.7}footer{margin-top:2rem}
</style></head>
<body><main>
<nav aria-label="Main"><a href="./">Mohammad Bassam Kashmar — Portfolio</a></nav>
<header><h1>Research publications and conferences</h1>
<p><strong>Mohammad Bassam Kashmar</strong> is a full-stack developer, data analyst and academic researcher based in Hama, Syria.</p>
<p lang="ar" dir="rtl">محمد بسام قشمر — مطور ويب وموبايل ومحلل بيانات وباحث. تتضمن هذه الصفحة المقالات والملخصات البحثية التي شارك بتأليفها.</p>
<p>These are collaborative research contributions. Original author lists and publication details are available from the linked publishers.</p>
<p><a href="https://orcid.org/0009-0005-0914-3678" rel="me noopener" target="_blank">ORCID 0009-0005-0914-3678</a></p></header>
<section aria-labelledby="journals"><h2 id="journals">Journal articles</h2><ol>${cards(content.articles)}</ol></section>
<section aria-labelledby="conferences"><h2 id="conferences">Conference contributions and published abstracts</h2>
<ol>${cards(content.conferences, content.articles.length)}</ol></section>
<footer><a href="./">Explore software projects and experience</a></footer>
</main><script src="./cache-client.js" defer></script></body></html>\n`);
await writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${base}</loc></url>
  <url><loc>${publicationUrl}</loc></url>
</urlset>\n`);
console.log('Built profile metadata, static project content, publication page and sitemap.');
