import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { checkHistoricalRedirects } from './check-historical-redirects.mjs';
import { verifyCommercialNavigation } from './check-navigation.mjs';
const base = process.env.DOCS_TEST_URL ?? 'http://127.0.0.1:3000';
// Drain network responses, including image/error bodies, so the CLI can close
// its pooled HTTP connections and exit after the assertions finish.
const request=async (path,init)=>{
 const response=await fetch(base+path,init);
 const body=await response.arrayBuffer();
 return new Response(body,{status:response.status,headers:response.headers});
};
const get=async (path,init)=>{const r=await request(path,init);assert.equal(r.status,200,path);return r;};
const sitemap=await (await get('/sitemap.xml')).text();
const urls=[...sitemap.matchAll(/<loc>https:\/\/tickerq.net(\/docs[^<]*)<\/loc>/g)].map(m=>m[1]);
const legacyPage = path => path === '/docs/legacy' || path.startsWith('/docs/legacy/');
assert.ok(urls.includes('/docs') && urls.includes('/docs/legacy'));
assert.ok(!urls.some(path => /^\/docs\/5\.x(?:\/|$)/.test(path)));
assert.ok(!sitemap.includes('<lastmod>'), 'Omit lastmod until per-page revision dates are available');
let canonicalChecks=0;
const renderedPages = new Map();
for(let i=0;i<urls.length;i+=6) await Promise.all(urls.slice(i,i+6).map(async path=>{
 const html=await (await get(path)).text();
 renderedPages.set(path, html);
 assert.ok(html.includes(`rel="canonical" href="https://tickerq.net${path}"`),`${path}: canonical`);
 const version=legacyPage(path)?'Legacy documentation':'5.x commercial documentation';
 assert.ok(html.includes(version),`${path}: banner`); canonicalChecks++;
}));
await checkHistoricalRedirects(base, renderedPages);
const oldIndex = await request('/docs/index', { redirect: 'manual' });
assert.equal(oldIndex.status, 308);
assert.equal(new URL(oldIndex.headers.get('location'), base).pathname, '/docs');
const quickStart = renderedPages.get('/docs/getting-started/quick-start');
assert.ok(quickStart.includes('<title>Schedule your first background job in ASP.NET Core with TickerQ</title>'));
const titles = Array.from(renderedPages.values(), html => html.match(/<title>([^<]+)<\/title>/)?.[1]);
assert.ok(titles.every(Boolean));
assert.equal(new Set(titles).size, titles.length, 'Each docs page needs a distinct search title');
for (const [path, html] of renderedPages) {
 assert.ok(html.includes('data-nosnippet'), `${path}: exclude the version banner from search snippets`);
 const counterpart = legacyPage(path) ? path.replace('/docs/legacy', '/docs') : path.replace('/docs', '/docs/legacy');
 if (renderedPages.has(counterpart))
   assert.ok(html.includes(`href="${counterpart}"`), `${path}: counterpart ${counterpart}`);
 if (legacyPage(path) && !renderedPages.has(counterpart)) {
   const redirect = await request(counterpart + '?from=bookmark', { redirect: 'manual' });
   assert.equal(redirect.status, 307, counterpart);
   const to = new URL(redirect.headers.get('location'),base);
   assert.equal(to.pathname + to.search, path + '?from=bookmark');
 }
 if (!legacyPage(path)) {
   const pinned = path.replace('/docs', '/docs/5.x');
   const page = await request(pinned, { redirect: 'manual' });
   assert.equal(page.status, 200, pinned);
   assert.ok((await page.text()).includes(`rel="canonical" href="https://tickerq.net${path}"`), pinned);
 }
}
for(const version of ['5.x','legacy']) for(const query of ['cron','StageAsync','IntegrationSettings','MapTicker','GetParentResult']) {
 const results=await (await get(`/api/search?version=${version}&query=${query}`)).json();
 if(query==='cron' || version==='5.x')assert.ok(results.length>0,`${version}: search results for ${query}`);
 for(const item of results) assert.equal(legacyPage(item.url.split('#')[0]),version==='legacy',`${version}: mixed search result ${item.url}`);
}
for (const [before, after] of [
 ['/docs/guides/error-handling.mdx', '/docs/legacy/guides/error-handling.mdx'],
 ['/llms.mdx/docs/guides/error-handling/content.md', '/llms.mdx/docs/legacy/guides/error-handling/content.md'],
 ['/og/docs/guides/error-handling/image.png', '/og/docs/legacy/guides/error-handling/image.png'],
]) {
 assert.ok(renderedPages.has('/docs/legacy/guides/error-handling'));
 const response = await request(before, { redirect: 'manual' });
 assert.equal(response.status, 307, before);
 assert.equal(new URL(response.headers.get('location'), base).pathname, after);
}
const defaultResults = await (await get('/api/search?query=cron')).json();
assert.ok(defaultResults.length && defaultResults.every(item => !legacyPage(item.url)), 'default search uses current docs');
assert.equal((await request('/docs/5.x/guides/error-handling')).status, 404);
for(const path of ['/docs/5.x/getting-started/quick-start.mdx','/docs/getting-started/quick-start.mdx','/docs.mdx','/docs/legacy/getting-started/quick-start.mdx','/docs/5.x.mdx']) {
 const r=await get(path); assert.match(r.headers.get('content-type'),/text\/markdown/);
 const text=await r.text();assert.match(text,/Documentation:/);
}
const markdown=await get('/docs',{headers:{Accept:'text/markdown'}});assert.match(markdown.headers.get('content-type'),/text\/markdown/);
for(const path of ['/llms-5x.txt','/llms-5x-full.txt','/llms.txt','/llms-full.txt','/llms-legacy-full.txt'])assert.ok((await (await get(path)).text()).length>200);
for(const path of ['/og/docs/5.x/image.png','/og/docs/dashboard/image.png','/og/docs/legacy/dashboard/image.png'])assert.match((await get(path)).headers.get('content-type'),/image\/png/);
assert.equal((await request('/api/search?version=bad&query=cron')).status,400);
assert.equal((await request('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:'bad'})})).status,400);
assert.equal((await request('/docs/5.x/missing-page')).status,404);

const home = await (await get('/')).text();
for (const lang of ['dotnet', 'nodejs', 'python']) {
 const path = `/docs/workers/${lang}`;
 assert.ok(renderedPages.has(path), `${path}: SDK guide in sitemap`);
 assert.ok(home.includes(`href="${path}"`), `${path}: direct link from homepage`);
 const exported = await (await get(`${path}.mdx`)).text();
 assert.ok(exported.includes('Run the job in the dashboard'), `${path}: worker walkthrough in Markdown export`);
}
// Validate source links against actual rendered anchors, not an approximated slugger.
const contentRoot = new URL('../content/docs-5x/', import.meta.url);
const contentFiles = await readdir(contentRoot, { recursive: true });
let anchorChecks = 0;
const screenshots = new Set();
for (const file of contentFiles.filter(file => file.endsWith('.mdx'))) {
 const body = (await readFile(new URL(file, contentRoot), 'utf8')).replace(/```[\s\S]*?```/g, '');
 const pagePath = '/docs/' + file.replace(/\.mdx$/, '').replace(/(^|\/)index$/, '');
 for (const [, path, hash] of body.matchAll(/\]\((\/docs[^\s)#?]*|)(?:#([^)]*))?\)/g)) {
  const target = path || pagePath.replace(/\/$/, '');
  const html = renderedPages.get(target);
  assert.ok(html, `${file}: missing page ${target}`);
  if (hash) {
   assert.ok(html.includes(`id="${decodeURIComponent(hash)}"`), `${file}: missing anchor ${target}#${hash}`);
   anchorChecks++;
  }
 }
 for (const [, target] of body.matchAll(/\bhref="(\/docs[^"?#]*)"/g)) {
  assert.ok(renderedPages.has(target), `${file}: missing card/link target ${target}`);
 }
 for (const [, name] of body.matchAll(/<DashboardScreenshot\s+name="([^"]+)"/g)) screenshots.add(name);
}
for (const name of screenshots) {
 const response = await get(`/images/dashboard/${name}.jpg`);
 assert.match(response.headers.get('content-type'), /image\/jpeg/, `screenshot ${name}`);
}
// Check the actual composed sidebar, including metadata-only task groups.
verifyCommercialNavigation();

console.log(JSON.stringify({anchors:anchorChecks,screenshots:screenshots.size,navigation:"passed",documentationPages:canonicalChecks,commercialPages:urls.filter(p=>!legacyPage(p)).length,search:'isolated',markdown:'passed',machineExports:'passed',images:'passed',invalidVersion:'rejected'}));
