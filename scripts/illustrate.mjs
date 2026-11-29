#!/usr/bin/env node
// Make one illustration from the terminal. Covers for projects and posts are
// generated automatically at build time; use this to preview seeds or to make
// a one-off image.
//
//   npm run illustrate -- --type work --seed 12
//   npm run illustrate -- --type passions --slug sun-prairie-mtb
//   npm run illustrate -- --type side --subject bike --seed 3 --out public/images/bike.svg
//
// Options
//   --type     work | passions | side | hero   (required; hero is the home intro strip)
//   --seed     any integer; same seed, same image
//   --slug     derive the seed from a slug, the same way the site does
//   --subject  side only: collage | bike         (default: collage)
//   --density  0.5 to 2, scales line counts      (default: 1)
//   --lines    0 to 1, how much turns to line work (default: 0.75; 0 = solid shapes)
//   --mark     path to a logo SVG to place in the composition
//   --mark-style  stamp | line | color             (default: stamp)
//   --mark-color  ink | signal | blueprint | moss | bloom (default: ink; stamp and line)
//   --out      output path                      (default: public/images/generated/<type>[-<subject>]-<seed>.svg)
//   (no --seed or --slug: a random seed, printed so you can reuse it)

import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { illustrate, seedFrom, TYPES } from "../src/lib/illustrate.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => {
    if (a.startsWith("--")) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith("--") ? all[i + 1] : true]);
    return acc;
  }, [])
);
const type = args.type;
if (!TYPES.includes(type)) {
  console.error("Use --type work, passions, side or hero. See the header of scripts/illustrate.mjs.");
  process.exit(1);
}
const seed = args.seed !== undefined ? parseInt(args.seed, 10) : args.slug ? seedFrom(args.slug) : Math.floor(Math.random() * 100000);
const subject = args.subject ?? "collage";
const out = args.out ?? `public/images/generated/${type}${type === "side" ? "-" + subject : ""}-${seed}.svg`;

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, illustrate({ type, seed, subject, density: args.density ?? 1, lines: args.lines ?? 0.75,
  mark: args.mark ? { svg: readFileSync(args.mark, "utf8"), style: args["mark-style"] ?? "stamp", color: args["mark-color"] ?? "ink" } : null }));
console.log(`Wrote ${out}  (type ${type}, seed ${seed}${type === "side" ? `, subject ${subject}` : ""})`);
