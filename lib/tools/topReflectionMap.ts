import {
  type DeclarationReflection,
  type ProjectReflection,
  ReflectionKind,
} from "typedoc";

/**
 * Returns the top-level reflections of a project, keyed by their name. With several entry points, the project holds one module per entry point, and the key of each of its reflections starts with the name of the module, such as `server/serve`.
 */
export function topReflectionMap(
  project: ProjectReflection,
): Record<string, DeclarationReflection> {
  return Object.fromEntries(
    (project.children ?? []).flatMap((child) =>
      child.kindOf(ReflectionKind.Module)
        ? (child.children ?? []).map(
            (reflection): [string, DeclarationReflection] => [
              `${child.name}/${reflection.name}`,
              reflection,
            ],
          )
        : [[child.name, child]],
    ),
  );
}
