import {
  type Application,
  Comment,
  CommentTag,
  Converter,
  ReflectionKind,
} from "typedoc";

import type { LifespanMap } from "../types.ts";
import { topReflectionMap } from "./topReflectionMap.ts";

/**
 * Makes `app` add a `@since` and a `@removed` block tag to each top-level reflection of `lifespanMap`, which TypeDoc renders as "Since" and "Removed" blocks. A tag already written in the comment is kept as it is.
 */
export function addLifespanTags(
  app: Application,
  lifespanMap: LifespanMap,
): void {
  app.converter.on(Converter.EVENT_RESOLVE_END, (context) => {
    Object.entries(topReflectionMap(context.project))
      // A re-export has no page of its own
      .filter(([, reflection]) => !reflection.kindOf(ReflectionKind.Reference))
      .forEach(([name, reflection]) => {
        const { removed, since } = lifespanMap[name] ?? {};
        // TypeDoc renders the comment of a function from its signatures
        const target = reflection.signatures?.[0] ?? reflection;
        const comment = target.comment ?? new Comment();
        const tagList = [
          ...(since === undefined || comment.getTag("@since") !== undefined
            ? []
            : [new CommentTag("@since", [{ kind: "text", text: since }])]),
          ...(removed === undefined || comment.getTag("@removed") !== undefined
            ? []
            : [new CommentTag("@removed", [{ kind: "text", text: removed }])]),
        ];
        if (tagList.length > 0) {
          comment.blockTags.push(...tagList);
          target.comment = comment;
        }
      });
  });
}
