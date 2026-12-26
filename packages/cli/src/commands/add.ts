import { Command } from "commander";
import fs from "fs-extra";
import path from "path";
import chalk from "chalk";
import ora from "ora";
import { OrbitUIConfig, readConfig } from "../config";
import { RegistryItem, resolveDependencies } from "../registry";
import { getRegistry } from "../registry/fetch";
import { detectPackageManager, installDeps } from "../utils/package-manager";
import { resolveAlias, resolveUtilsFile, rewriteImports } from "../utils/project";
import { exportedNames, providesExports, sameContent } from "../utils/existing-file";
import { syncSkill } from "../skill";

export function addCommand(): Command {
  return new Command("add")
    .description("Add a component to your project")
    .argument("[components...]", "component names to add")
    .option("-a, --all", "Add all available components")
    .option("-o, --overwrite", "Overwrite existing files")
    .action(async (componentNames: string[], options) => {
      let config: OrbitUIConfig;
      try {
        config = await readConfig();
      } catch {
        console.error(chalk.red("\n  Glass Orbit is not initialized."));
        console.log(chalk.gray("  Run ") + chalk.cyan("npx glass-orbit init") + chalk.gray(" first.\n"));
        process.exit(1);
      }

      const pm = detectPackageManager();
      const spinner = ora("Loading registry...").start();

      try {
        const registry = await getRegistry();

        let targets: string[];

        if (options.all) {
          targets = Array.from(registry.keys());
        } else if (componentNames.length > 0) {
          targets = componentNames;
        } else {
          spinner.stop();
          const available = Array.from(registry.keys());
          const { selected } = await import("inquirer").then((m) =>
            m.default.prompt([
              {
                type: "checkbox",
                name: "selected",
                message: "Which components do you want to add?",
                choices: available.map((name) => {
                  const item = registry.get(name)!;
                  return {
                    name: `${name} ${chalk.gray(`— ${item.type}`)}`,
                    value: name,
                  };
                }),
              },
            ])
          );
          targets = selected;
        }

        if (targets.length === 0) {
          spinner.info("No components selected.");
          return;
        }

        const resolved = new Set<string>();
        const allItems: RegistryItem[] = [];

        for (const name of targets) {
          if (!registry.has(name)) {
            spinner.warn(chalk.yellow(`Component "${name}" not found. Skipping.`));
            continue;
          }
          allItems.push(...resolveDependencies(name, registry, resolved));
        }

        const componentsDir = resolveAlias(config.aliases.components);

        const allDeps: string[] = [];

        for (const item of allItems) {
          spinner.text = `Adding ${chalk.cyan(item.name)}...`;

          for (const file of item.files) {
            const targetPath =
              file.type === "registry:lib" || file.type === "registry:style"
                ? libTargetPath(file.path, config.aliases.utils)
                : path.join(componentsDir, file.path);

            const content = rewriteImports(file.content, config.aliases.utils, targetPath);
            const shown = path.relative(process.cwd(), targetPath) || targetPath;

            if (await fs.pathExists(targetPath)) {
              const existing = await fs.readFile(targetPath, "utf-8");
              // Nothing would change (e.g. the utils.ts that init just wrote): no question
              if (sameContent(existing, content)) continue;
              // The utils file only has to provide cn: keep the user's own, even with --overwrite
              if (isUtilsFile(file) && providesExports(existing, content)) {
                spinner.info(`Kept ${chalk.gray(shown)}: it already exports ${[...exportedNames(content)].join(", ")}`);
                continue;
              }
              if (!options.overwrite) {
                spinner.stop();
                const { overwrite } = await import("inquirer").then((m) =>
                  m.default.prompt([
                    {
                      type: "confirm",
                      name: "overwrite",
                      message: `${shown} already exists and is different. Overwrite?`,
                      default: false,
                    },
                  ])
                );
                spinner.start();
                if (!overwrite) {
                  spinner.info(`Skipped ${chalk.gray(shown)}`);
                  continue;
                }
              }
            }

            await fs.ensureDir(path.dirname(targetPath));
            await fs.writeFile(targetPath, content);
          }

          if (item.tailwind?.css) {
            const added = await appendCss(config.tailwind.css, item.tailwind.css);
            if (added) spinner.info(`Added ${chalk.cyan(item.name)} styles to ${chalk.cyan(config.tailwind.css)}`);
          }

          if (item.dependencies && item.dependencies.length > 0) {
            allDeps.push(...item.dependencies);
          }
        }

        // Install all deps at once
        if (allDeps.length > 0) {
          const uniqueDeps = [...new Set(allDeps)];
          spinner.text = `Installing dependencies with ${chalk.cyan(pm)}: ${chalk.gray(uniqueDeps.join(", "))}`;
          installDeps(uniqueDeps);
        }

        spinner.succeed(
          chalk.green(`Added ${allItems.length} component(s)! ✨`)
        );

        for (const item of allItems) {
          console.log(chalk.gray(`  ✓ ${item.name}`));
        }
        if (allItems.some((item) => item.name === "webview")) {
          console.log();
          console.log(chalk.gray("  Web view: add ") + chalk.cyan("viewport-fit=cover") + chalk.gray(" to your viewport meta tag"));
          console.log(chalk.gray("  and mount ") + chalk.cyan("<WebViewSetup />") + chalk.gray(" once near the root of your app."));
        }
        // Keep the agent skill in step with this CLI (respects "skill": false)
        const skillNote = await syncSkill(config).catch(() => undefined);
        if (skillNote) {
          console.log();
          console.log(skillNote);
        }
        console.log();
      } catch (err) {
        spinner.fail(chalk.red("Failed to add components"));
        console.error((err as Error).message);
        process.exit(1);
      }
    });
}

/**
 * Appends a registry CSS block to the user's global CSS, once.
 * The block's first line is its marker comment, used to detect it later.
 */
async function appendCss(cssPath: string, css: string): Promise<boolean> {
  const marker = css.trimStart().split("\n")[0].trim();
  const existing = (await fs.pathExists(cssPath)) ? await fs.readFile(cssPath, "utf-8") : "";
  if (marker && existing.includes(marker)) return false;
  await fs.ensureFile(cssPath);
  await fs.appendFile(cssPath, `${existing.length ? "\n\n" : ""}${css.trim()}\n`);
  return true;
}

/** The registry's utils module (the cn helper), as opposed to other lib files. */
function isUtilsFile(file: { path: string; type: string }): boolean {
  if (file.type !== "registry:lib") return false;
  return path.basename(file.path, path.extname(file.path)) === "utils";
}

/**
 * The utils module goes to the file its alias names (e.g. src/lib/utils.ts);
 * any other lib file goes next to it.
 */
function libTargetPath(filePath: string, utilsAlias: string): string {
  const ext = path.extname(filePath);
  const utilsFile = resolveUtilsFile(utilsAlias, ext || ".ts");
  if (path.basename(filePath, ext) === "utils") return utilsFile;
  return path.join(path.dirname(utilsFile), filePath);
}
