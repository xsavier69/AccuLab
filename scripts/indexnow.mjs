// Avisa a Bing (y demás buscadores con IndexNow) de las URLs del sitemap publicado.
// Ejecutar DESPUÉS de que el despliegue esté en producción: npm run indexnow
// La clave es pública por diseño: el protocolo la comprueba en https://acculab.bio/<clave>.txt
const KEY = '5c255d08f65b79370585e5540dc7b8f8';
const xml = await (await fetch('https://acculab.bio/sitemap.xml')).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'acculab.bio', key: KEY, keyLocation: `https://acculab.bio/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} · ${urlList.length} URLs`);
if (!res.ok) process.exit(1);
