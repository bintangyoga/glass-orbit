import { Command } from "commander";
import inquirer from "inquirer";
import fs from "fs-extra";
import path from "path";
import chalk from "chalk";
import ora from "ora";
import { OrbitUIConfig, defaultConfig, CONFIG_FILE } from "../config";
import { generateThemeCSS, orbitDark, orbitLight } from "../theme";
import { generateCNUtil } from "../utils/cn";
import { detectAliases, detectGlobalCss, resolveUtilsFile } from "../utils/project";
import { hasThemeBlock } from "../utils/theme-block";
import { DEFAULT_SKILL_PATH, installSkill } from "../skill";

export function initCommand(): Command {
  return new Command("init")
    .description("Initialize Glass Orbit in your project")
    .option("-y, --yes", "Skip prompts, use defaults")
    .option("--no-skill", `Do not add the agent skill (${DEFAULT_SKILL_PATH}) for coding agents`)
    .action(async (options: { yes?: boolean; skill: boolean }) => {
      console.log(chalk.cyan("\n✨ Welcome to Glass Orbit!\n"));

      let config: OrbitUIConfig;
      // The project's own alias (@/, ~/...) or plain paths when it has none
      const detected = detectAliases();

      if (options.yes) {
        config = {
          ...defaultConfig,
          tailwind: { ...defaultConfig.tailwind, css: detectGlobalCss() },
          aliases: detected,
          skill: options.skill ? { path: DEFAULT_SKILL_PATH } : false,
        };
      } else {
        const answers = await inquirer.prompt([
          {
            type: "list",
            name: "style",
            message: "Which style do you want?",
            choices: [
              { name: "Default  — glass gradient + depth effects", value: "default" },
              { name: "Minimal — clean, no effects", value: "minimal" },
            ],
            default: "default",
          },
          {
            type: "confirm",
            name: "typescript",
            message: "Do you use TypeScript?",
            default: true,
          },
          {
            type: "input",
            name: "tailwindCss",
            message: "Where is your global CSS file?",
            default: detectGlobalCss(),
          },
          {
            type: "input",
            name: "componentsAlias",
            message: "Where should components be installed?",
            default: detected.components,
          },
          {
            type: "input",
            name: "utilsAlias",
            message: "Where should the cn utility be installed?",
            default: detected.utils,
          },
          {
            type: "confirm",
            name: "skill",
            message: `Add the agent skill to ${DEFAULT_SKILL_PATH}, so Claude Code and other coding agents know how to use glass-orbit?`,
            default: true,
            when: () => options.skill,
          },
        ]);

        config = {
          style: answers.style,
          typescript: answers.typescript,
          tailwind: {
            css: answers.tailwindCss,
            baseColor: "slate",
          },
          aliases: {
            components: answers.componentsAlias,
            utils: answers.utilsAlias,
          },
          skill: options.skill && answers.skill !== false ? { path: DEFAULT_SKILL_PATH } : false,
        };
      }

      const spinner = ora("Setting up Glass Orbit...").start();

      try {
        // 1. Write config file
        await fs.writeJSON(CONFIG_FILE, config, { spaces: 2 });

        // 2. Write theme CSS
        const themeCSS = generateThemeCSS(orbitDark, orbitLight);
        const cssPath = config.tailwind.css;

        if (await fs.pathExists(cssPath)) {
          const existing = await fs.readFile(cssPath, "utf-8");
          // Append theme if not already present (old orbit-ui marker counts too)
          if (!hasThemeBlock(existing)) {
            await fs.appendFile(cssPath, `${existing.trim() ? "\n\n" : ""}${themeCSS}`);
            spinner.info(`Appended theme to ${chalk.cyan(cssPath)}`);
          } else {
            spinner.info(`Theme already exists in ${chalk.cyan(cssPath)}`);
          }
        } else {
          await fs.ensureFile(cssPath);
          await fs.writeFile(cssPath, themeCSS);
          spinner.info(`Created ${chalk.cyan(cssPath)} with glass-orbit theme`);
        }

        // 3. Write cn utility
        const ext = config.typescript ? "ts" : "js";
        const utilsPath = resolveUtilsFile(config.aliases.utils, ext);
        await fs.ensureDir(path.dirname(utilsPath));
        await fs.writeFile(utilsPath, generateCNUtil());

        // 4. Agent skill, so coding agents know the components and rules
        if (config.skill) {
          const result = await installSkill(config.skill.path);
          if (result === "not-ours") {
            spinner.warn(`${chalk.cyan(config.skill.path)} already holds another skill; left it alone`);
            config.skill = false;
            await fs.writeJSON(CONFIG_FILE, config, { spaces: 2 });
          } else if (result !== "missing-bundle") {
            spinner.info(`Added the agent skill to ${chalk.cyan(config.skill.path)}`);
          }
        }

        spinner.succeed(chalk.green("Glass Orbit initialized! ✨"));
        console.log();
        console.log(chalk.gray("  Next steps:"));
        console.log(chalk.gray("  1. Install dependencies:  ") + chalk.cyan("npm install clsx tailwind-merge class-variance-authority"));
        console.log(chalk.gray("  2. Add components:         ") + chalk.cyan("npx glass-orbit add button"));
        console.log(chalk.gray("  3. Customize theme:        ") + chalk.cyan("npx glass-orbit theme"));
        if (config.skill) {
          console.log();
          console.log(chalk.gray("  Coding agents: the skill in ") + chalk.cyan(config.skill.path) + chalk.gray(" teaches them glass-orbit."));
          console.log(chalk.gray("  Commit it with your code. ") + chalk.cyan("npx glass-orbit skill remove") + chalk.gray(" takes it out."));
        }
        console.log();
      } catch (err) {
        spinner.fail(chalk.red("Failed to initialize"));
        console.error((err as Error).message);
        process.exit(1);
      }
    });
}
