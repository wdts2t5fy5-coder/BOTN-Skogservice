// Alt er statiske filer. Eneste unntak: støff.no og stuffstudio.no åpner Støff-siden (/studio/) direkte på forsiden.
const STOFF = new Set(['xn--stff-hra.no', 'www.xn--stff-hra.no', 'stuffstudio.no', 'www.stuffstudio.no']);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (STOFF.has(url.hostname) && url.pathname === '/') {
      url.pathname = '/studio/';
      return env.ASSETS.fetch(new Request(url, request));
    }
    return env.ASSETS.fetch(request);
  },
};
