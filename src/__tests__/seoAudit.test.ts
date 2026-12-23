import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import seoRouting from '../data/languages/seoRouting.json';
import { buildRouteJsonLd, getRouteCanonicalUrl } from '../../scripts/generate-seo-routes.mjs';

const ROOT_DIR = path.resolve(__dirname, '../..');
const BASE_URL = 'https://basiclanguage.school';

describe('SEO, Structured Data, Sitemap & Asset Integrity Audit', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  const robotsTxt = fs.readFileSync(path.join(ROOT_DIR, 'public/robots.txt'), 'utf-8');
  const sitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public/sitemap.xml'), 'utf-8');
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public/manifest.json'), 'utf-8'));
  const netlifyToml = fs.readFileSync(path.join(ROOT_DIR, 'netlify.toml'), 'utf-8');

  it('includes complete primary SEO, robots, Open Graph, and Twitter Card meta tags in index.html', () => {
    const titleMatch = indexHtml.match(/<title>([^<]+)<\/title>/i);
    expect(titleMatch).not.toBeNull();
    expect(titleMatch![1]).toBe('Basic Language School — Free Online Language Learning (15 Languages)');
    expect(titleMatch![1].length).toBeGreaterThanOrEqual(20);
    expect(titleMatch![1].length).toBeLessThanOrEqual(75);

    const descMatch = indexHtml.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    expect(descMatch).not.toBeNull();
    expect(descMatch![1].length).toBeGreaterThanOrEqual(100);
    expect(descMatch![1].length).toBeLessThanOrEqual(200);

    expect(indexHtml).toMatch(/<meta\s+name="robots"\s+content="[^"]*index,\s*follow[^"]*"/i);
    expect(indexHtml).toContain('<meta name="author" content="John Bendfeldt" />');
    expect(indexHtml).toContain('<link rel="author" href="https://johnbendfeldt.com/" />');
    expect(indexHtml).toContain(`<link rel="canonical" href="${BASE_URL}/" />`);
    expect(indexHtml).toContain('property="og:image:width" content="1200"');
    expect(indexHtml).toContain('property="og:image:height" content="630"');

    for (const prop of [
      'og:type',
      'og:url',
      'og:site_name',
      'og:locale',
      'og:title',
      'og:description',
      'og:image',
      'og:image:alt',
    ]) {
      expect(indexHtml).toContain(`property="${prop}"`);
    }

    for (const name of [
      'twitter:card',
      'twitter:title',
      'twitter:description',
      'twitter:image',
      'twitter:image:alt',
    ]) {
      expect(indexHtml).toContain(`name="${name}"`);
    }
  });

  it('embeds valid JSON-LD structured data with Person, EducationalOrganization, WebSite, WebApplication, and 15-course ItemList', () => {
    const ldMatch = indexHtml.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    expect(ldMatch).not.toBeNull();

    const jsonLd = JSON.parse(ldMatch![1]);
    expect(jsonLd['@context']).toBe('https://schema.org');
    expect(Array.isArray(jsonLd['@graph'])).toBe(true);

    const types = jsonLd['@graph'].map((node: { '@type': string }) => node['@type']);
    expect(types).toContain('Person');
    expect(types).toContain('EducationalOrganization');
    expect(types).toContain('WebSite');
    expect(types).toContain('WebApplication');
    expect(types).toContain('ItemList');

    const person = jsonLd['@graph'].find((node: { '@type': string }) => node['@type'] === 'Person');
    expect(person['@id']).toBe('https://johnbendfeldt.com/#person');
    expect(person.name).toBe('John Bendfeldt');
    expect(person.url).toBe('https://johnbendfeldt.com/');

    const org = jsonLd['@graph'].find((node: { '@type': string }) => node['@type'] === 'EducationalOrganization');
    expect(org.founder).toEqual({ '@id': 'https://johnbendfeldt.com/#person' });

    const webApp = jsonLd['@graph'].find((node: { '@type': string }) => node['@type'] === 'WebApplication');
    expect(webApp.author).toEqual({ '@id': 'https://johnbendfeldt.com/#person' });
    expect(webApp.creator).toEqual({ '@id': 'https://johnbendfeldt.com/#person' });

    const itemList = jsonLd['@graph'].find((node: { '@type': string }) => node['@type'] === 'ItemList');
    expect(itemList.numberOfItems).toBe(15);
    expect(itemList.itemListElement.length).toBe(15);
  });

  it('enriches static SEO routes with route-specific BreadcrumbList, WebPage/AboutPage, Course JSON-LD, and standalone canonical alignment', () => {
    const ldMatch = indexHtml.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    const baseJsonLd = JSON.parse(ldMatch![1]);

    const aboutLd = buildRouteJsonLd(baseJsonLd, {
      path: '/about',
      title: 'About & Contact | Basic Language School',
      description: 'About Basic Language School.',
    });
    const aboutTypes = aboutLd['@graph'].map((n: { '@type': string }) => n['@type']);
    expect(aboutTypes).toContain('AboutPage');
    expect(aboutTypes).toContain('BreadcrumbList');

    const spanishLd = buildRouteJsonLd(baseJsonLd, {
      path: '/learn/es/alphabet',
      langId: 'es',
      langName: 'Spanish',
      section: 'alphabet',
      title: 'Spanish Alphabet & Pronunciation | Basic Language School',
      description: 'Learn the Spanish alphabet with audio.',
    });
    const webPage = spanishLd['@graph'].find((n: { '@type': string }) => n['@type'] === 'WebPage');
    const breadcrumb = spanishLd['@graph'].find((n: { '@type': string }) => n['@type'] === 'BreadcrumbList');
    const course = spanishLd['@graph'].find((n: { '@type': string }) => n['@type'] === 'Course');
    expect(webPage.url).toBe(`${BASE_URL}/learn/es/alphabet`);
    expect(webPage.author).toEqual({ '@id': 'https://johnbendfeldt.com/#person' });
    expect(breadcrumb.itemListElement).toHaveLength(3);
    expect(course.name).toBe('Free Online Basic Spanish Course');
    expect(course.creator).toEqual({ '@id': 'https://johnbendfeldt.com/#person' });

    // Cross-domain canonical alignment for standalone sister sites
    expect(getRouteCanonicalUrl({ path: '/russian', langId: 'ru', section: 'alphabet', isLanguageEntry: true })).toBe('https://basicrussian.org/');
    expect(getRouteCanonicalUrl({ path: '/learn/ru/alphabet', langId: 'ru', section: 'alphabet' })).toBe('https://basicrussian.org/alphabet');
    expect(getRouteCanonicalUrl({ path: '/learn/ru/grammar', langId: 'ru', section: 'grammar' })).toBe(`${BASE_URL}/learn/ru/grammar`);
    expect(getRouteCanonicalUrl({ path: '/english', langId: 'en', section: 'alphabet', isLanguageEntry: true })).toBe('https://basicenglish.school/');
    expect(getRouteCanonicalUrl({ path: '/learn/en/phrases', langId: 'en', section: 'phrases' })).toBe('https://basicenglish.school/phrases');
    expect(getRouteCanonicalUrl({ path: '/learn/en/grammar', langId: 'en', section: 'grammar' })).toBe(`${BASE_URL}/learn/en/grammar`);
    expect(getRouteCanonicalUrl({ path: '/french', langId: 'fr', section: 'alphabet', isLanguageEntry: true })).toBe('https://basicfrench.org/');
    expect(getRouteCanonicalUrl({ path: '/learn/fr/quiz', langId: 'fr', section: 'quiz' })).toBe('https://basicfrench.org/quiz');
    expect(getRouteCanonicalUrl({ path: '/spanish', langId: 'es', section: 'alphabet', isLanguageEntry: true })).toBe(`${BASE_URL}/learn/es/alphabet`);

    // Hub-exclusive grammar route keeps all BreadcrumbList items on basiclanguage.school and includes FAQPage
    const ruGrammarLd = buildRouteJsonLd(baseJsonLd, {
      path: '/learn/ru/grammar',
      langId: 'ru',
      langName: 'Russian',
      section: 'grammar',
      title: 'Russian Grammar & Flashcards | Basic Language School',
      description: 'Interactive Russian grammar lessons and flashcards.',
    });
    const ruGrammarBreadcrumb = ruGrammarLd['@graph'].find((n: { '@type': string }) => n['@type'] === 'BreadcrumbList');
    const ruGrammarFaq = ruGrammarLd['@graph'].find((n: { '@type': string }) => n['@type'] === 'FAQPage');
    expect(ruGrammarBreadcrumb.itemListElement[1].item).toBe(`${BASE_URL}/learn/ru/alphabet`);
    expect(ruGrammarBreadcrumb.itemListElement[2].item).toBe(`${BASE_URL}/learn/ru/grammar`);
    expect(ruGrammarFaq).toBeDefined();
    expect(ruGrammarFaq.mainEntity.length).toBeGreaterThanOrEqual(2);

    // Cross-domain canonicalized routes do not duplicate FAQPage on basiclanguage.school
    const frNumbersLd = buildRouteJsonLd(baseJsonLd, {
      path: '/learn/fr/numbers',
      langId: 'fr',
      langName: 'French',
      section: 'numbers',
      title: 'Numbers in French (0–1,000): Free Chart & Audio',
      description: 'Learn numbers in French from 0 to 1,000 with audio.',
    });
    expect(frNumbersLd['@graph'].find((n: { '@type': string }) => n['@type'] === 'FAQPage')).toBeUndefined();
  });

  it('never references non-existent public assets in index.html or manifest.json and keeps og-image optimized', () => {
    expect(indexHtml).not.toContain('/splash-screen.png');

    for (const icon of manifest.icons || []) {
      const assetPath = path.join(ROOT_DIR, 'public', icon.src.replace(/^\//, ''));
      expect(fs.existsSync(assetPath), `Missing manifest icon: ${icon.src}`).toBe(true);
    }

    for (const shot of manifest.screenshots || []) {
      const assetPath = path.join(ROOT_DIR, 'public', shot.src.replace(/^\//, ''));
      expect(fs.existsSync(assetPath), `Missing manifest screenshot: ${shot.src}`).toBe(true);
    }

    const ogImagePath = path.join(ROOT_DIR, 'public/og-image.png');
    expect(fs.existsSync(ogImagePath)).toBe(true);
    expect(fs.statSync(ogImagePath).size).toBeLessThan(300 * 1024);

    const emailFooterPath = path.join(ROOT_DIR, 'public/email-footer.png');
    expect(fs.existsSync(emailFooterPath)).toBe(true);
    expect(fs.statSync(emailFooterPath).size).toBeLessThan(30 * 1024);
  });

  it('keeps internal voice-test.html out of public/ and archived under docs/', () => {
    expect(fs.existsSync(path.join(ROOT_DIR, 'public/voice-test.html'))).toBe(false);
    expect(fs.existsSync(path.join(ROOT_DIR, 'docs/voice-test.html'))).toBe(true);
    expect(robotsTxt).not.toContain('/voice-test.html');
    expect(netlifyToml).not.toContain('for = "/voice-test.html"');
  });

  it('provides complete, high-quality SEO metadata and canonical-only sitemap URLs for all 15 languages', () => {
    const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const lastmods = [...sitemapXml.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)];
    expect(new Set(locs).size).toBe(locs.length);
    expect(lastmods.length).toBe(locs.length);
    expect(locs).toContain(`${BASE_URL}/`);
    expect(locs).toContain(`${BASE_URL}/about`);
    expect(locs).toContain(`${BASE_URL}/privacy`);
    expect(locs).toContain(`${BASE_URL}/terms`);

    const standaloneMap = seoRouting.standaloneCanonical as Record<string, { origin: string; sections: string[] }>;
    const requiredSections = ['alphabet', 'grammar', 'phrases', 'words', 'numbers', 'quiz'];
    for (const [langId, meta] of Object.entries(SUPPORTED_LANGUAGES)) {
      const sections = meta.hasTimeGuide ? [...requiredSections, 'time'] : requiredSections;
      const standalone = standaloneMap[langId];
      for (const section of sections) {
        const seo = meta.seo[section];
        expect(seo, `Missing seo.${section} for ${langId}`).toBeDefined();
        expect(seo.title.length, `Title too short/long for ${langId}/${section}`).toBeGreaterThanOrEqual(20);
        expect(seo.title.length, `Title too long for ${langId}/${section}`).toBeLessThanOrEqual(70);
        expect(seo.title).not.toMatch(/\binkl\./i);
        expect(seo.description.length, `Description too short for ${langId}/${section}`).toBeGreaterThanOrEqual(100);
        expect(seo.description.length, `Description too long for ${langId}/${section}`).toBeLessThanOrEqual(180);

        const url = `${BASE_URL}/learn/${langId}/${section}`;
        if (standalone && standalone.sections.includes(section)) {
          // Cross-domain canonicalized URLs must not be submitted in basiclanguage.school's sitemap
          expect(locs).not.toContain(url);
        } else {
          expect(locs).toContain(url);
        }
      }
    }
  });

  it('includes canonical, author, and Open Graph tags on standalone legal pages', () => {
    for (const page of ['privacy', 'terms']) {
      const html = fs.readFileSync(path.join(ROOT_DIR, `public/${page}/index.html`), 'utf-8');
      expect(html).toContain(`<link rel="canonical" href="${BASE_URL}/${page}">`);
      expect(html).toContain('<meta name="author" content="John Bendfeldt">');
      expect(html).toContain('<link rel="author" href="https://johnbendfeldt.com/">');
      expect(html).toContain('<meta name="robots" content="index, follow">');
      expect(html).toContain(`property="og:url" content="${BASE_URL}/${page}"`);
    }
  });
});
