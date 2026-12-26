#!/usr/bin/env node

import { Command } from "commander";
import { initCommand } from "./commands/init";
import { addCommand } from "./commands/add";
import { listCommand } from "./commands/list";
import { themeCommand } from "./commands/theme";
import { skillCommand } from "./commands/skill";

// Read from package.json so `glass-orbit --version` always matches the published version.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { version } = require("../package.json") as { version: string };

const program = new Command();

program
  .name("glass-orbit")
  .description("✨ Glass-style React UI components, built mobile first")
  .version(version);

program.addCommand(initCommand());
program.addCommand(addCommand());
program.addCommand(listCommand());
program.addCommand(themeCommand());
program.addCommand(skillCommand());

program.parse();
