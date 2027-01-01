/**
 * Builds the website: one HTML file for each page and for each page of the
 * documentation, the search index and the two downloads.
 */
import { resolve } from "node:path";
import { build, type Plugin } from "vite";
import { PAGES } from "./docs";
import { SITE } from "./docs/page";
import { docsPage, fill, lostPage, searchIndex, sitePage } from "./layout";
import { SITE_PAGES, START_PAGE } from "./pages";
import { zipFolder } from "./zip";

const at = (path: string) =>
  resolve(import.meta.dirname, "..", path).replaceAll("\\", "/");

/** HTML files that exist only here: address on the disk, and how to write it. */
const files = new Map<string, () => string>([
  [at("index.html"), () => sitePage(START_PAGE)],
  ...SITE_PAGES.map(
    (page) => [at(`${page.path.slice(1)}.html`), () => sitePage(page)] as const,
  ),
  ...PAGES.map(
    (page) => [at(`${page.path.slice(1)}.html`), () => docsPage(page)] as const,
  ),
  [at("404.html"), () => lostPage],
]);

/** The SDK as one file, for sites without a build step. */
async function sdkFile(): Promise<string> {
  const result = await build({
    configFile: false,
    logLevel: "silent",
    esbuild: { legalComments: "none" },
    build: {
      write: false,
      target: "es2022",
      lib: {
        entry: at("../../packages/sdk-core/src/index.ts"),
        formats: ["es"],
        fileName: "scamshield",
      },
    },
  });
  const [{ output }] = result as { output: { code: string }[] }[];
  return `/*! ScamShield SDK | MIT License | https://github.com/Spartans-01/ScamShield */\n${output[0]!.code}`;
}

const sitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
    ...[START_PAGE, ...SITE_PAGES, ...PAGES].map(({ path }) => path),
  ]
    .map((path) => `  <url><loc>${SITE}${path}</loc></url>`)
    .join("\n")}\n</urlset>\n`;

const downloads: Record<
  string,
  { type: string; make: () => string | Buffer | Promise<string> }
> = {
  "search.json": {
    type: "application/json",
    make: () => JSON.stringify(searchIndex()),
  },
  "sitemap.xml": { type: "application/xml", make: sitemap },
  "robots.txt": {
    type: "text/plain",
    make: () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
  },
  "scamshield.js": { type: "text/javascript", make: sdkFile },
  "scamshield-extension.zip": {
    type: "application/zip",
    make: () => zipFolder(at("../extension/dist"), "scamshield-extension"),
  },
};

export function website(): Plugin {
  return {
    name: "scamshield-website",

    config: () => ({
      build: {
        rollupOptions: { input: [...files.keys()] },
      },
    }),
    resolveId: (id) => (files.has(id) ? id : undefined),
    load: (id) => files.get(id)?.(),
    transformIndexHtml: { order: "pre", handler: fill },

    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const { pathname } = new URL(request.url ?? "/", "http://localhost");
        const page = files.get(at(`${pathname.slice(1) || "index"}.html`));
        const download = downloads[pathname.slice(1)];
        const answer = async () => {
          if (page) {
            response.setHeader("Content-Type", "text/html");
            response.end(await server.transformIndexHtml(pathname, page()));
          } else if (download) {
            response.setHeader("Content-Type", download.type);
            response.end(await download.make());
          } else next();
        };
        answer().catch(next);
      });
    },

    async generateBundle() {
      for (const [fileName, { make }] of Object.entries(downloads))
        this.emitFile({ type: "asset", fileName, source: await make() });
    },
  };
}
