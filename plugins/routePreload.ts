import path from "node:path";
import { build, type Plugin, type Rollup } from "vite";

const ROUTE_TABLE = "src/app/routePages.ts";
const BOOT_ENTRY = "src/app/bootPreload.ts";

function routeChunks(
  bundle: Rollup.OutputBundle,
  routeIds: string[],
  base: string,
): Record<string, string[]> {
  const chunks = Object.values(bundle).filter((item): item is Rollup.OutputChunk => item.type === "chunk");
  const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
  const collect = (fileName: string, into: Set<string>) => {
    if (into.has(fileName)) return;
    into.add(fileName);
    byName.get(fileName)?.imports.forEach((name) => collect(name, into));
  };
  const eager = new Set<string>();
  chunks.filter((chunk) => chunk.isEntry).forEach((chunk) => collect(chunk.fileName, eager));
  const result: Record<string, string[]> = {};
  for (const id of routeIds) {
    const chunk = chunks.find((item) => item.facadeModuleId === id) ?? chunks.find((item) => id in item.modules);
    if (!chunk) continue;
    const files = new Set<string>();
    collect(chunk.fileName, files);
    result[path.basename(id).replace(/\.[jt]sx?$/, "")] = [...files]
      .filter((file) => !eager.has(file))
      .map((file) => `${base}${file}`);
  }
  return result;
}

export function routePreload(): Plugin {
  let root = "";
  let base = "/";
  let bootFile: string | null = null;
  return {
    name: "upfler-route-preload",
    apply: "build",
    enforce: "pre",
    configResolved(config) {
      root = config.root;
      base = config.base;
    },
    async generateBundle(_, bundle) {
      const table = this.getModuleInfo(path.resolve(root, ROUTE_TABLE));
      if (!table) this.error(`route preload: ${ROUTE_TABLE} is not part of the bundle`);
      const manifest = routeChunks(bundle, [...table.dynamicallyImportedIds], base);
      const result = await build({
        configFile: false,
        root,
        logLevel: "warn",
        publicDir: false,
        define: { __ROUTE_CHUNKS__: JSON.stringify(manifest) },
        build: {
          write: false,
          emptyOutDir: false,
          minify: true,
          target: "es2020",
          lib: {
            entry: path.resolve(root, BOOT_ENTRY),
            formats: ["iife"],
            name: "upflerBoot",
            fileName: () => "boot.js",
          },
        },
      });
      const outputs = Array.isArray(result) ? result : [result];
      const chunk = outputs
        .flatMap((output) => ("output" in output ? output.output : []))
        .find((item) => item.type === "chunk");
      if (!chunk || chunk.type !== "chunk") this.error("route preload: boot script build produced no code");
      const code = chunk.code;
      const ref = this.emitFile({ type: "asset", name: "boot.js", source: code });
      bootFile = this.getFileName(ref);
    },
    transformIndexHtml: {
      order: "post",
      handler() {
        if (!bootFile) return;
        return [
          {
            tag: "script",
            attrs: { async: true, src: `${base}${bootFile}` },
            injectTo: "head",
          },
        ];
      },
    },
  };
}
