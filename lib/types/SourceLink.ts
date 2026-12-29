/**
 * TypeDoc options that link the sources of a version to its revision on GitHub.
 */
export type SourceLink = {
  /**
   * Revision that the links point to, such as `v2.3.0`.
   */
  gitRevision: string;
  /**
   * Address of a source line, with the `{gitRevision}`, `{path}` and `{line}` placeholders of TypeDoc.
   */
  sourceLinkTemplate: string;
};
