import { Command } from "commander";
import chalk from "chalk";
import { getRegistry } from "../registry/fetch";

export function listCommand(): Command {
  return new Command("list")
    .description("List all available Glass Orbit components")
    .action(async () => {
      try {
        const registry = await getRegistry();

        console.log(chalk.cyan("\n✨ Available Glass Orbit components:\n"));

        const items = Array.from(registry.values());

        for (const item of items) {
          const deps = item.registryDependencies?.length
            ? chalk.gray(` (requires: ${item.registryDependencies.join(", ")})`)
            : "";
          console.log(`  ${chalk.green("●")} ${chalk.bold(item.name)} ${chalk.gray(`[${item.type}]`)}${deps}`);

          if (item.description) {
            console.log(chalk.gray(`    ${item.description}`));
          }

          if (item.dependencies?.length) {
            console.log(chalk.gray(`    npm deps: ${item.dependencies.join(", ")}`));
          }
        }

        console.log();
        console.log(chalk.gray(`  Total: ${items.length} components`));
        console.log(chalk.gray("  Add a component: ") + chalk.cyan("npx glass-orbit add <name>"));
        console.log();
      } catch (err) {
        console.error(chalk.red("Failed to load registry:"), (err as Error).message);
        process.exit(1);
      }
    });
}
