import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SEO_ROUTING = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'src/data/languages/seoRouting.json'), 'utf-8')
);
const BASE_URL = SEO_ROUTING.baseUrl;
const PERSON_ID = 'https://johnbendfeldt.com/#person';
const ORG_ID = `${BASE_URL}/#organization`;
const WEBSITE_ID = `${BASE_URL}/#website`;

const SECTIONS_WITH_TIME = ['alphabet', 'grammar', 'phrases', 'words', 'numbers', 'time', 'quiz'];
const SECTIONS_NO_TIME = ['alphabet', 'grammar', 'phrases', 'words', 'numbers', 'quiz'];

const SECTION_LABELS = {
  alphabet: 'Alphabet',
  grammar: 'Grammar',
  phrases: 'Phrases',
  words: 'Words',
  numbers: 'Numbers',
  time: 'Time',
  quiz: 'Quiz',
};

const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/**
 * Resolves the canonical URL for any static route, aligning equivalent Russian,
 * English, and French pages to their standalone primary SEO domains while
 * preserving self-canonicals for unique hub-only pages (such as grammar) and
 * the 12 hub-only languages.
 */
export function getRouteCanonicalUrl(route) {
  if (route.canonicalUrl) return route.canonicalUrl;
  if (route.langId) {
    const standalone = SEO_ROUTING.standaloneCanonical[route.langId];
    if (standalone) {
      if (route.isLanguageEntry) {
        return `${standalone.origin}/`;
      }
      if (route.section && standalone.sections.includes(route.section)) {
        return `${standalone.origin}/${route.section}`;
      }
    }
    if (route.isLanguageEntry) {
      return `${BASE_URL}/learn/${route.langId}/alphabet`;
    }
  }
  return `${BASE_URL}${route.path}`;
}

/**
 * Enriches the root JSON-LD @graph with route-specific WebPage/AboutPage,
 * BreadcrumbList, and per-language Course entities so deep static routes
 * carry full structured data for crawlers.
 */
export function buildRouteJsonLd(baseJsonLd, route) {
  const canonicalUrl = getRouteCanonicalUrl(route);
  const pageUrl = `${BASE_URL}${route.path}`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const graph = Array.isArray(baseJsonLd['@graph']) ? [...baseJsonLd['@graph']] : [];

  if (route.path === '/about') {
    graph.push(
      {
        '@type': 'AboutPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: route.title,
        description: route.description,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: { '@id': ORG_ID },
        author: { '@id': PERSON_ID },
        breadcrumb: { '@id': breadcrumbId },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Basic Language School',
            item: `${BASE_URL}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'About & Contact',
            item: canonicalUrl,
          },
        ],
      }
    );
  } else if (route.langId && route.langName && route.section) {
    const standalone = SEO_ROUTING.standaloneCanonical[route.langId];
    const courseId = `${BASE_URL}/learn/${route.langId}#course`;
    const isSelfCanonical = canonicalUrl.startsWith(`${BASE_URL}/`);
    const courseUrl = standalone
      ? `${standalone.origin}/`
      : `${BASE_URL}/learn/${route.langId}/alphabet`;
    // Keep BreadcrumbList within basiclanguage.school for self-canonical hub routes (e.g. /learn/ru/grammar)
    const breadcrumbCourseUrl = isSelfCanonical
      ? `${BASE_URL}/learn/${route.langId}/alphabet`
      : courseUrl;
    const inLanguage = route.langId === 'en' ? 'en' : ['en', route.langId];
    const sectionLabel = SECTION_LABELS[route.section] || route.section;

    graph.push(
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: canonicalUrl,
        name: route.title,
        description: route.description,
        inLanguage,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': courseId },
        author: { '@id': PERSON_ID },
        breadcrumb: { '@id': breadcrumbId },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Basic Language School',
            item: `${BASE_URL}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: `Basic ${route.langName}`,
            item: breadcrumbCourseUrl,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: sectionLabel,
            item: canonicalUrl,
          },
        ],
      },
      {
        '@type': 'Course',
        '@id': courseId,
        name: `Free Online Basic ${route.langName} Course`,
        description: route.description,
        url: courseUrl,
        inLanguage,
        educationalLevel: 'Beginner to Intermediate',
        teaches: `${route.langName} language`,
        isAccessibleForFree: true,
        creator: { '@id': PERSON_ID },
        provider: { '@id': ORG_ID },
        offers: {
          '@type': 'Offer',
          category: 'Free',
          price: '0',
          priceCurrency: 'USD',
        },
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'online',
        },
      }
    );

    if (isSelfCanonical && ['grammar', 'numbers', 'alphabet', 'time'].includes(route.section)) {
      const faqItems = buildSectionFaqItems(route.langName, route.section);
      if (faqItems.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          mainEntity: faqItems.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        });
      }
    }
  }

  return {
    ...baseJsonLd,
    '@graph': graph,
  };
}

function buildSectionFaqItems(langName, section) {
  switch (section) {
    case 'grammar':
      return [
        {
          question: `What topics are covered in the free ${langName} grammar guide?`,
          answer: `This free ${langName} grammar guide covers foundational grammatical gender and agreement, high-frequency verb conjugations, descriptive adjectives, and interactive flashcards with native studio neural audio.`,
        },
        {
          question: `Is this ${langName} grammar lesson suitable for complete beginners?`,
          answer: `Yes. Every ${langName} grammar rule includes beginner-friendly examples, pronunciation audio, and interactive flashcards so you can practice at your own pace with no account required.`,
        },
      ];
    case 'numbers':
      return [
        {
          question: `How high can I learn to count in ${langName} on this page?`,
          answer: `You can learn and practice ${langName} numbers from 0 to 1,000, including 1–20, tens up to 100, and hundreds up to 1,000, with pronunciation guides and studio neural audio.`,
        },
        {
          question: `Does the ${langName} numbers chart include audio pronunciation?`,
          answer: `Yes. Every number card in the ${langName} numbers guide includes click-to-play native studio audio and phonetic transliteration where applicable.`,
        },
      ];
    case 'alphabet':
      return [
        {
          question: `How can beginners learn the ${langName} alphabet quickly?`,
          answer: `Each letter or character in the ${langName} alphabet guide includes pronunciation notes, example vocabulary, transliteration, and studio neural audio so you can recognize and pronounce every sound.`,
        },
      ];
    case 'time':
      return [
        {
          question: `How do you ask and tell time in ${langName}?`,
          answer: `This ${langName} time guide teaches how to ask what time it is, say hours, half-hours, quarter-hours, and everyday time expressions with native studio audio pronunciation.`,
        },
      ];
    default:
      return [];
  }
}

export function generateSeoRoutes() {
  const seoMetadata = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'src/data/languages/seoMetadata.json'), 'utf-8')
  );

  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error(`Missing built index.html at ${indexPath}`);
  }

  const template = fs.readFileSync(indexPath, 'utf-8');
  const ldMatch = template.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  const baseJsonLd = ldMatch ? JSON.parse(ldMatch[1]) : null;

  const routes = [
    {
      path: '/about',
      title: 'About & Contact | Basic Language School',
      description:
        'Learn about Basic Language School, created by John Bendfeldt — a free, privacy-friendly platform for learning 15 world languages across 210 pairs with studio audio.',
      heading: 'About Basic Language School',
      summary:
        'Created by John Bendfeldt, Basic Language School provides free online courses across 15 world languages and 210 bidirectional pairs with studio neural audio, grammar flashcards, phonetic keyboards, and spaced-repetition quizzes.',
      navLinks: [
        { href: '/', label: 'Basic Language School Home (15 Languages)' },
        { href: '/learn/es/alphabet', label: 'Learn Spanish' },
        { href: '/learn/es/numbers', label: 'Numbers in Spanish' },
        { href: '/learn/pt/grammar', label: 'Portuguese Grammar Guide' },
        { href: '/learn/hi/numbers', label: 'Numbers in Hindi' },
        { href: '/learn/de/alphabet', label: 'Learn German' },
        { href: '/learn/ja/alphabet', label: 'Learn Japanese' },
        { href: 'https://basicenglish.school/', label: 'Basic English Standalone App' },
        { href: 'https://basicfrench.org/', label: 'Basic French Standalone App' },
        { href: 'https://basicrussian.org/', label: 'Basic Russian Standalone App' },
        { href: '/privacy', label: 'Privacy Policy' },
        { href: '/terms', label: 'Terms of Service' },
      ],
    },
  ];

  for (const [langId, langInfo] of Object.entries(seoMetadata)) {
    const sections = langInfo.hasTimeGuide ? SECTIONS_WITH_TIME : SECTIONS_NO_TIME;
    const standalone = SEO_ROUTING.standaloneCanonical[langId];
    const langSlug = SEO_ROUTING.languageSlugs[langId] || langId;
    const baseNavLinks = [
      { href: '/', label: 'Basic Language School Home (15 Languages)' },
      ...sections.map((s) => {
        const useStandalone = standalone && standalone.sections.includes(s);
        return {
          href: useStandalone ? `${standalone.origin}/${s}` : `/learn/${langId}/${s}`,
          label: `${langInfo.name} ${SECTION_LABELS[s] || s}`,
        };
      }),
      ...(standalone
        ? [{ href: `${standalone.origin}/`, label: `Basic ${langInfo.name} Standalone App (${standalone.label})` }]
        : []),
      { href: '/about', label: 'About Basic Language School' },
    ];

    for (const section of sections) {
      const meta = langInfo.seo[section];
      if (!meta) continue;
      routes.push({
        path: `/learn/${langId}/${section}`,
        langId,
        langName: langInfo.name,
        section,
        title: meta.title,
        description: meta.description,
        heading: meta.title.replace(/\s*\|\s*Basic Language School$/i, ''),
        summary: meta.description,
        navLinks: baseNavLinks,
      });
    }

    // Generate static SEO HTML for clean language entry routes (e.g. /ru, /russian, /en, /english)
    const entryMeta = langInfo.seo.alphabet;
    if (entryMeta) {
      for (const entryPath of [`/${langId}`, `/${langSlug}`]) {
        routes.push({
          path: entryPath,
          langId,
          langName: langInfo.name,
          section: 'alphabet',
          isLanguageEntry: true,
          title: `Learn ${langInfo.name} Online Free | Basic Language School`,
          description: entryMeta.description,
          heading: `Learn Basic ${langInfo.name} Online`,
          summary: entryMeta.description,
          navLinks: baseNavLinks,
        });
      }
    }
  }

  const resolvedDistDir = path.resolve(DIST_DIR);

  for (const route of routes) {
    const canonicalUrl = getRouteCanonicalUrl(route);
    if (!canonicalUrl.startsWith('https://')) {
      throw new Error(`Invalid canonical URL for route ${route.path}: ${canonicalUrl}`);
    }
    const escapedCanonical = escapeHtml(canonicalUrl);
    const escapedTitle = escapeHtml(route.title);
    const escapedDesc = escapeHtml(route.description);

    const navItemsHtml = route.navLinks
      .map((l) => `          <li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`)
      .join('\n');

    const staticShellHtml = `<main>
        <h1>${escapeHtml(route.heading)}</h1>
        <p>${escapeHtml(route.summary)}</p>
        <p>Free online course by <a href="https://johnbendfeldt.com/" rel="author">John Bendfeldt</a> on <a href="${BASE_URL}/">Basic Language School</a>.</p>
        <nav aria-label="Course navigation">
          <ul>
${navItemsHtml}
          </ul>
        </nav>
      </main>`;

    let html = template
      .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapedTitle}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="description" content="${escapedDesc}" />`
      )
      .replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        () => `<link rel="canonical" href="${escapedCanonical}" />`
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:url" content="${escapedCanonical}" />`
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:title" content="${escapedTitle}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:description" content="${escapedDesc}" />`
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="twitter:title" content="${escapedTitle}" />`
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="twitter:description" content="${escapedDesc}" />`
      )
      .replace(
        /<noscript>[\s\S]*?<\/noscript>/i,
        () => `<noscript>
      <h1>${escapeHtml(route.heading)}</h1>
      <p>${escapeHtml(route.summary)} Created by <a href="https://johnbendfeldt.com/" rel="author">John Bendfeldt</a>. Please enable JavaScript to use the full interactive app.</p>
      <nav aria-label="Course navigation">
        <ul>
${navItemsHtml}
        </ul>
      </nav>
    </noscript>`
      )
      .replace(
        /<div\s+id="root"><\/div>/i,
        () => `<div id="root">${staticShellHtml}</div>`
      );

    if (baseJsonLd) {
      const routeJsonLd = buildRouteJsonLd(baseJsonLd, route);
      const serializedLd = JSON.stringify(routeJsonLd, null, 2)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
      html = html.replace(
        /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
        () => `<script type="application/ld+json">\n${serializedLd}\n    </script>`
      );
    }

    const outFile = path.resolve(resolvedDistDir, `${route.path.replace(/^\/+/, '')}.html`);
    if (!outFile.startsWith(resolvedDistDir + path.sep)) {
      throw new Error(`Unsafe static SEO output path: ${outFile}`);
    }
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html, 'utf-8');
  }

  // Stamp dist/sitemap.xml <lastmod> with the build date so deploys stay fresh
  const distSitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  if (fs.existsSync(distSitemapPath)) {
    const today = new Date().toISOString().slice(0, 10);
    const sitemapXml = fs
      .readFileSync(distSitemapPath, 'utf-8')
      .replace(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g, `<lastmod>${today}</lastmod>`);
    fs.writeFileSync(distSitemapPath, sitemapXml, 'utf-8');
  }

  console.log(`Generated ${routes.length} static SEO route HTML files in dist/`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  generateSeoRoutes();
}
