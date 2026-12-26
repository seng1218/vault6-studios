import { cache } from "react";
import { festivalFor, readChoice } from "@/lib/festivals";
import { readSetting } from "@/lib/settings";

/** The festival the shop is dressed for now, or null. Read once for each page. */
export const currentFestival = cache(async () => festivalFor(readChoice(await readSetting("theme").catch(() => undefined)), new Date()));
