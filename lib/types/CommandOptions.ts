/**
 * Options of the command line.
 */
export type CommandOptions = {
  /**
   * Whether to print the summary of the command's usage.
   */
  help: boolean;
  /**
   * Folder to render into.
   */
  out: string;
  /**
   * Whether to print the version of the generator.
   */
  version: boolean;
  /**
   * Whether to render the documentation site, with a folder per major version and `next`, instead of the working tree alone.
   */
  versions: boolean;
};
