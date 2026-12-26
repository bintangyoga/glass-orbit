import { Command } from "commander";
import chalk from "chalk";
import { OrbitUIConfig, readConfig, writeConfig } from "../config";
import { DEFAULT_SKILL_PATH, bundledSkillVersion, installSkill, removeSkill, skillPathOf } from "../skill";

async function tryReadConfig(): Promise<OrbitUIConfig | undefined> {
  try {
    return await readConfig();
  } catch {
    return undefined;
  }
}

export function skillCommand(): Command {
  const add = new Command("add")
    .description("Add or update the agent skill (the default when you run `glass-orbit skill`)")
    .option("-p, --path <dir>", `Folder for the skill (default: ${DEFAULT_SKILL_PATH}, or the one in glass-orbit.json)`)
    .option("-f, --force", "Replace the folder even if its SKILL.md was not written by glass-orbit")
    .action(async (options: { path?: string; force?: boolean }) => {
      const config = await tryReadConfig();
      const dir = options.path ?? (config && skillPathOf(config)) ?? DEFAULT_SKILL_PATH;
      const result = await installSkill(dir, { force: options.force });
      const version = bundledSkillVersion();

      switch (result) {
        case "missing-bundle":
          console.error(chalk.red("\n  This glass-orbit package has no skill bundled. Update it: npx glass-orbit@latest skill\n"));
          return process.exit(1);
        case "not-ours":
          console.log(chalk.yellow(`\n  ${dir}/SKILL.md was not written by glass-orbit, so it was left alone.`));
          console.log(chalk.gray("  Use --force to replace it, or --path to put the skill somewhere else.\n"));
          return process.exit(1);
        case "unchanged":
          console.log(chalk.gray(`\n  The agent skill in ${dir} is already up to date (${version}).\n`));
          break;
        default:
          console.log(chalk.green(`\n  ✓ Agent skill ${result === "updated" ? "updated" : "added"} in ${chalk.cyan(dir)} (${version})`));
          console.log(chalk.gray("  Claude Code and other agents that read Agent Skills now know how to use glass-orbit.\n"));
      }

      if (config) await writeConfig({ ...config, skill: { path: dir } });
    });

  const remove = new Command("remove")
    .description("Remove the agent skill, and stop `add` from putting it back")
    .option("-p, --path <dir>", "Folder of the skill (default: the one in glass-orbit.json)")
    .option("-f, --force", "Remove the folder even if its SKILL.md was not written by glass-orbit")
    .action(async (options: { path?: string; force?: boolean }) => {
      const config = await tryReadConfig();
      const dir = options.path ?? (config?.skill ? config.skill.path : DEFAULT_SKILL_PATH);
      const result = await removeSkill(dir, { force: options.force });
      if (result === "not-ours") {
        console.log(chalk.yellow(`\n  ${dir} does not hold a glass-orbit skill, so it was left alone. Use --force to remove it anyway.\n`));
        process.exit(1);
      }
      if (config) await writeConfig({ ...config, skill: false });
      console.log(
        result === "removed"
          ? chalk.green(`\n  ✓ Removed the agent skill from ${chalk.cyan(dir)}`)
          : chalk.gray(`\n  No agent skill in ${dir}.`),
      );
      if (config) console.log(chalk.gray("  glass-orbit.json now says \"skill\": false, so `add` leaves it out. `glass-orbit skill` adds it back.\n"));
      else console.log();
    });

  return new Command("skill")
    .description("Manage the agent skill that teaches coding agents to use glass-orbit")
    .addCommand(add, { isDefault: true })
    .addCommand(remove);
}
