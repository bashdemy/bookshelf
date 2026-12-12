const MAX_HTML_BYTES = 512 * 1024; // 512 KB cap to prevent Worker memory exhaustion
const MAX_REDIRECTS = 3;
const ALLOWED_CONTENT_TYPES = ['text/html', 'application/xhtml+xml', 'text/plain'];

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata',
]);

const BLOCKED_SUFFIXES = ['.localhost', '.local', '.internal', '.home.arpa', '.lan'];

function isIpLiteral(hostname: string): boolean {
  // IPv6 literal (URL.hostname keeps brackets, e.g. "[::1]")
  if (hostname.startsWith('[') || hostname.includes(':')) {
    return true;
  }
  // Standard dotted IPv4, decimal integer IP, hex/octal IP forms
  if (/^[\d.]+$/.test(hostname) || /^0x[0-9a-f]+$/i.test(hostname)) {
    return true;
  }
  return false;
}

export function isURL(str: string): boolean {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafePublicUrl(str: string): boolean {
  try {
    const url = new URL(str);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return false;
    }
    if (url.username || url.password) {
      return false;
    }
    if (url.port && url.port !== '80' && url.port !== '443') {
      return false;
    }

    const hostname = url.hostname.toLowerCase().replace(/\.$/, '');
    if (!hostname || !hostname.includes('.')) {
      return false;
    }
    if (BLOCKED_HOSTNAMES.has(hostname)) {
      return false;
    }
    if (BLOCKED_SUFFIXES.some((suffix) => hostname.endsWith(suffix))) {
      return false;
    }
    if (isIpLiteral(hostname)) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

async function readBoundedText(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) {
    return '';
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: false });
  let totalBytes = 0;
  let result = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      const remaining = maxBytes - totalBytes;
      if (remaining <= 0) {
        await reader.cancel();
        break;
      }

      if (value.byteLength > remaining) {
        result += decoder.decode(value.subarray(0, remaining), { stream: false });
        totalBytes += remaining;
        await reader.cancel();
        break;
      }

      result += decoder.decode(value, { stream: true });
      totalBytes += value.byteLength;
    }
    result += decoder.decode();
  } finally {
    reader.releaseLock();
  }

  return result;
}

export async function fetchPage(url: string): Promise<{ html: string; url: string }> {
  let currentUrl = url;

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    if (!isSafePublicUrl(currentUrl)) {
      throw new Error('URL is not allowed');
    }

    const response = await fetch(currentUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; BookshelfBot/1.0)',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1',
      },
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location || redirects === MAX_REDIRECTS) {
        throw new Error('Too many redirects');
      }
      currentUrl = new URL(location, currentUrl).toString();
      continue;
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (contentType && !ALLOWED_CONTENT_TYPES.some((type) => contentType.includes(type))) {
      await response.body?.cancel();
      throw new Error('Unsupported content type');
    }

    const html = await readBoundedText(response, MAX_HTML_BYTES);
    return { html, url: currentUrl };
  }

  throw new Error('Too many redirects');
}


