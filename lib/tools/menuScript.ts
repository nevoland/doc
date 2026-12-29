import { menuTarget } from "./menuTarget.ts";
import { versionMenu } from "./versionMenu.ts";

/**
 * Returns the script of the version menu, which TypeDoc loads on every page as its `customJs`: `versionMenu`, called with `menuTarget`, both serialized from their source.
 */
export function menuScript(): string {
  return `(${versionMenu.toString()})(${menuTarget.toString()});\n`;
}
