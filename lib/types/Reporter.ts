/**
 * Prints the progress of a run.
 */
export type Reporter = {
  /**
   * Prints a step, such as the version being rendered.
   */
  info(line: string): void;
  /**
   * Prints a problem that doesn't stop the run, such as a version that could not be rendered.
   */
  warn(line: string): void;
};
