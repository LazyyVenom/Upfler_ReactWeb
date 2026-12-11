import fs from "node:fs";
import type { Plugin } from "vite";

const PREFIX = "\0react-icon:";
const IMPORT = /import\s*\{([^}]*)\}\s*from\s*["']react-icons\/([a-z0-9]+)["'];?/g;
const ICON = /^export function (\w+) \(props\) \{\n {2}return GenIcon\((.*)\)\(props\);\n\};?$/gm;

export function splitIconImports(code: string): string | null {
  let changed = false;
  const result = code.replace(IMPORT, (statement, members: string, pack: string) => {
    if (pack === "lib") return statement;
    const lines: string[] = [];
    for (const raw of members.split(",")) {
      const member = raw.trim();
      if (!member) continue;
      if (member.startsWith("type ")) return statement;
      const [name, alias] = member.split(/\s+as\s+/);
      lines.push(`import ${alias ?? name} from "${PREFIX}${pack}/${name}";`);
    }
    changed = true;
    return lines.join(" ");
  });
  return changed ? result : null;
}

export function splitIcons(): Plugin {
  const packs = new Map<string, Map<string, string>>();

  const parsePack = (file: string) => {
    let icons = packs.get(file);
    if (!icons) {
      const source = fs.readFileSync(file, "utf8");
      icons = new Map([...source.matchAll(ICON)].map((m) => [m[1], m[2]]));
      packs.set(file, icons);
    }
    return icons;
  };

  return {
    name: "upfler-split-icons",
    apply: "build",
    enforce: "pre",
    resolveId(id) {
      return id.startsWith(PREFIX) ? id : null;
    },
    async load(id) {
      if (!id.startsWith(PREFIX)) return null;
      const [pack, name] = id.slice(PREFIX.length).split("/");
      const resolved = await this.resolve(`react-icons/${pack}`);
      if (!resolved) this.error(`cannot resolve react-icons/${pack}`);
      const data = parsePack(resolved.id).get(name);
      if (!data) this.error(`react-icons/${pack} has no icon ${name}`);
      return `import { GenIcon } from "react-icons/lib";\nexport default function ${name}(props) {\n  return GenIcon(${data})(props);\n}\n`;
    },
    transform(code, id) {
      if (id.includes("/node_modules/") || !/\.[jt]sx?$/.test(id) || !code.includes("react-icons/")) return null;
      const next = splitIconImports(code);
      return next === null ? null : { code: next, map: null };
    },
  };
}
