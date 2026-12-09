import cli from "../../../cli/package.json";

/** The published glass-orbit version, read from the CLI package so the badge never goes stale. */
export const VERSION: string = cli.version;
