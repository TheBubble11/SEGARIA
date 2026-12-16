import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { resolve as resolvePath } from "node:path";
import { pathToFileURL } from "node:url";

const PROJECT_ROOT = process.cwd();

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.includes("node_modules")) {
      return nextResolve(specifier, context);
    }

    if (specifier.startsWith("@/")) {
      const subPath = specifier.slice(2);
      const candidates = [
        resolvePath(PROJECT_ROOT, "src", subPath),
        resolvePath(PROJECT_ROOT, "src", `${subPath}.ts`),
        resolvePath(PROJECT_ROOT, "src", `${subPath}.tsx`),
        resolvePath(PROJECT_ROOT, "src", subPath, "index.ts"),
      ];
      for (const candidate of candidates) {
        if (existsSync(candidate)) {
          return nextResolve(pathToFileURL(candidate).href, context);
        }
      }
    }

    if (specifier.startsWith("next/")) {
      const nextFile = resolvePath(PROJECT_ROOT, "node_modules", `${specifier}.js`);
      if (existsSync(nextFile)) {
        return nextResolve(pathToFileURL(nextFile).href, context);
      }
    }

    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:") &&
      !specifier.endsWith(".ts") &&
      !specifier.endsWith(".js") &&
      !specifier.endsWith(".mjs")
    ) {
      const parentDir = resolvePath(
        new URL(context.parentURL).pathname.replace(/^\/([A-Za-z]:)/, "$1"),
        ".."
      );
      const tsCandidate = resolvePath(parentDir, `${specifier}.ts`);
      if (existsSync(tsCandidate)) {
        return nextResolve(pathToFileURL(tsCandidate).href, context);
      }
    }

    return nextResolve(specifier, context);
  },
});
