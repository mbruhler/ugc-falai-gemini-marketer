import * as cheerio from 'cheerio';

export interface ScrapedData {
  title: string | null;
  description: string | null;
  logoUrl: string | null;
  colors: string[];
  text: string;
  links: string[];
}

export async function fetchAndParse(url: string): Promise<ScrapedData> {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; UGCBot/1.0)',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch page: ${response.status} ${response.statusText}`);
  }

  const html = await response.text();
  return parseHTML(html, url);
}

export function parseHTML(html: string, baseUrl: string): ScrapedData {
  const $ = cheerio.load(html);

  // Extract title
  const title = $('title').text().trim() ||
    $('meta[property="og:title"]').attr('content') ||
    $('meta[name="twitter:title"]').attr('content') ||
    null;

  // Extract description
  const description = $('meta[name="description"]').attr('content') ||
    $('meta[property="og:description"]').attr('content') ||
    $('meta[name="twitter:description"]').attr('content') ||
    null;

  // Extract logo
  const logoUrl = findLogoUrl($, baseUrl);

  // Extract colors from inline styles and CSS
  const colors = extractColors($);

  // Extract main text content
  const text = extractMainText($);

  // Extract links
  const links = extractLinks($, baseUrl);

  return {
    title,
    description,
    logoUrl,
    colors,
    text,
    links,
  };
}

function findLogoUrl($: cheerio.CheerioAPI, baseUrl: string): string | null {
  // Try common logo selectors
  const logoSelectors = [
    'link[rel="icon"]',
    'link[rel="shortcut icon"]',
    'link[rel="apple-touch-icon"]',
    'img[alt*="logo" i]',
    'img[class*="logo" i]',
    'img[id*="logo" i]',
    '.logo img',
    '#logo img',
    'header img:first',
  ];

  for (const selector of logoSelectors) {
    const el = $(selector).first();
    const src = el.attr('href') || el.attr('src');
    if (src) {
      return resolveUrl(src, baseUrl);
    }
  }

  return null;
}

function extractColors($: cheerio.CheerioAPI): string[] {
  const colors = new Set<string>();
  const hexRegex = /#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b/g;
  const rgbRegex = /rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)/g;

  // Check inline styles
  $('[style]').each((_, el) => {
    const style = $(el).attr('style') || '';
    const hexMatches = style.match(hexRegex) || [];
    const rgbMatches = style.match(rgbRegex) || [];
    hexMatches.forEach(c => colors.add(c.toLowerCase()));
    rgbMatches.forEach(c => colors.add(rgbToHex(c)));
  });

  // Check style tags
  $('style').each((_, el) => {
    const css = $(el).text() || '';
    const hexMatches = css.match(hexRegex) || [];
    hexMatches.forEach(c => colors.add(c.toLowerCase()));
  });

  // Filter out common non-brand colors
  const filtered = Array.from(colors).filter(c => {
    const lower = c.toLowerCase();
    return !['#000', '#000000', '#fff', '#ffffff', '#333', '#333333', '#666', '#666666'].includes(lower);
  });

  return filtered.slice(0, 10);
}

function extractMainText($: cheerio.CheerioAPI): string {
  // Remove script and style elements
  $('script, style, nav, footer, header').remove();

  // Get text from body
  const text = $('body').text()
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 5000); // Limit text length

  return text;
}

function extractLinks($: cheerio.CheerioAPI, baseUrl: string): string[] {
  const links: string[] = [];

  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
      links.push(resolveUrl(href, baseUrl));
    }
  });

  return [...new Set(links)].slice(0, 50);
}

function resolveUrl(url: string, baseUrl: string): string {
  try {
    return new URL(url, baseUrl).href;
  } catch {
    return url;
  }
}

function rgbToHex(rgb: string): string {
  const match = rgb.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/);
  if (!match) return rgb;

  const r = parseInt(match[1], 10);
  const g = parseInt(match[2], 10);
  const b = parseInt(match[3], 10);

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
