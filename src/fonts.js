import path from "node:path";
import { fromRoot } from "./paths.js";

const FACES = [
  ["Noto Sans SC", "NotoSansSC-Regular.woff2", 400],
  ["Noto Sans SC", "NotoSansSC-Bold.woff2", 700],
  ["Noto Serif SC", "NotoSerifSC-Regular.woff2", 400],
  ["Noto Serif SC", "NotoSerifSC-Bold.woff2", 700],
  ["LXGW WenKai", "LXGWWenKai-Regular.woff2", 400],
  ["Newsreader", "Newsreader-Regular.woff2", 400],
  ["Newsreader", "Newsreader-SemiBold.woff2", 600],
  ["Outfit", "Outfit-Regular.woff2", 400],
  ["Outfit", "Outfit-SemiBold.woff2", 600],
  ["IBM Plex Mono", "IBMPlexMono-Regular.woff2", 400],
  ["IBM Plex Mono", "IBMPlexMono-SemiBold.woff2", 600],
  ["Fraunces", "Fraunces-SemiBold.woff2", 600],
  ["Source Serif 4", "SourceSerif4-SemiBold.woff2", 600],
];

export function fontFaceCss() {
  return FACES.map(([family, file, weight]) => {
    const href = pathToFileUrl(fromRoot("fonts", file));
    return `@font-face{font-family:"${family}";src:url("${href}") format("woff2");font-weight:${weight};font-style:normal;font-display:block;}`;
  }).join("\n");
}

export function pathToFileUrl(absPath) {
  const resolved = path.resolve(absPath).replace(/\\/g, "/");
  return encodeURI(`file://${resolved.startsWith("/") ? "" : "/"}${resolved}`);
}
