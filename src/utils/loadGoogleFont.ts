// Fuentes para las imágenes OG (satori). Se descarga la fuente completa una
// sola vez por grosor y se reutiliza en todas las imágenes del build: antes se
// pedía un subset por cada post (~500 peticiones), y un solo 500 de Google
// Fonts tumbaba el deploy entero.

const USER_AGENT =
  // UA viejo para que Google devuelva TTF (satori no lee woff2)
  "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1";

const RETRIES = 3;

async function fetchWithRetry(url: string, init?: RequestInit): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      const res = await fetch(url, init);
      if (res.ok) return res;
      lastError = new Error(`HTTP ${res.status} al descargar ${url}`);
    } catch (err) {
      lastError = err;
    }
    if (attempt < RETRIES) {
      await new Promise(r => setTimeout(r, 1000 * attempt));
    }
  }
  throw new Error(
    `Failed to download dynamic font after ${RETRIES} attempts: ${String(lastError)}`
  );
}

async function loadGoogleFont(font: string, weight: number): Promise<ArrayBuffer> {
  const API = `https://fonts.googleapis.com/css2?family=${font}:wght@${weight}`;

  const css = await (
    await fetchWithRetry(API, { headers: { "User-Agent": USER_AGENT } })
  ).text();

  const resource = css.match(
    /src: url\((.+?)\) format\('(opentype|truetype)'\)/
  );

  if (!resource) throw new Error("Failed to download dynamic font");

  const res = await fetchWithRetry(resource[1]);
  return res.arrayBuffer();
}

// Caché por build: una promesa por fuente+grosor. Si falla se borra, para que
// la siguiente imagen lo vuelva a intentar en vez de heredar el error.
const cache = new Map<string, Promise<ArrayBuffer>>();

function getFont(font: string, weight: number): Promise<ArrayBuffer> {
  const key = `${font}:${weight}`;
  let p = cache.get(key);
  if (!p) {
    p = loadGoogleFont(font, weight);
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

async function loadGoogleFonts(
  // Se conserva la firma de antes; ya no se usa porque se baja la fuente completa.
  _text?: string
): Promise<
  Array<{ name: string; data: ArrayBuffer; weight: number; style: string }>
> {
  const fontsConfig = [
    { name: "Noto Sans", font: "Noto+Sans", weight: 400, style: "normal" },
    { name: "Noto Sans", font: "Noto+Sans", weight: 700, style: "normal" },
  ];

  return Promise.all(
    fontsConfig.map(async ({ name, font, weight, style }) => ({
      name,
      data: await getFont(font, weight),
      weight,
      style,
    }))
  );
}

export default loadGoogleFonts;
