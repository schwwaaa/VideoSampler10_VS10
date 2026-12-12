// VS10 smoke test: opens index.html in headless Chrome and does what a person
// does. It loads a 10-second clip, auto-slices it, records a jam, triggers a
// pad, saves the project and loads it back. It fails on any JavaScript error.
//
// Run:  npm install, then npm test   (uses the Chrome installed on the machine;
//       set CHROME_PATH to use another Chrome or Chromium)
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const clip = join(root, "tests/fixtures/test-clip-10s.webm");

let failures = 0;
const check = (ok, what) => { console.log(`${ok ? "✔" : "✖"} ${what}`); if (!ok) failures++; };

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
);
const page = await browser.newPage();

// Errors from the page's own code fail the test. Google Fonts and YouTube's
// player script are outside requests: if the network refuses them, that's not VS10's fault.
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error" && !/Failed to load resource|ERR_|fonts\.g|youtube/i.test(m.text())) errors.push(m.text());
});

await page.goto(pathToFileURL(join(root, "index.html")).href);

// 1. Load a local video.
await page.setInputFiles("#fileInput", clip);
await page.waitForFunction(() => document.getElementById("durationText").textContent.trim().startsWith("10"), null, { timeout: 15000 });
check(true, "video loaded (duration 10 s)");

// 2. Auto-slice into 10 markers and 10 pads.
await page.click("#loadDemoSlicesBtn");
const assigned = await page.locator("#pads .pad:not(.unassigned)").count();
check(assigned === 10, `auto-slice: 10 pads assigned (got ${assigned})`);

// 3. Record a jam: R, keys 1 3 5 2, R.
await page.locator("body").click({ position: { x: 5, y: 5 } }); // focus the page, not a field
await page.keyboard.press("r");
// VS10 ignores hits in the first 40 ms after R (so the R press itself never
// counts); a person is never that fast, so wait like one.
await page.waitForTimeout(300);
for (const key of ["1", "3", "5", "2"]) {
  await page.keyboard.press(key);
  await page.waitForTimeout(400);
}
await page.keyboard.press("r");
const meta = await page.textContent("#recordedJamMeta");
check(/^4 hits/.test(meta.trim()), `jam recorded: "${meta.trim()}"`);

// 4. Pad 3 plays from slice 3 (starts at 2 s).
await page.keyboard.press("3");
await page.waitForTimeout(500);
const playback = await page.evaluate(() => ({ t: document.getElementById("video").currentTime, paused: document.getElementById("video").paused }));
check(!playback.paused && playback.t >= 2 && playback.t < 3.5, `pad 3 plays from 2 s (at ${playback.t.toFixed(2)} s)`);

// 5. Save the project.
const [download] = await Promise.all([page.waitForEvent("download"), page.click("#saveProjectBtn")]);
const savedPath = await download.path();
const saved = JSON.parse(readFileSync(savedPath, "utf8"));
check(download.suggestedFilename() === "vs10_project.json", "project saved as vs10_project.json");
check(saved.markers?.length === 10 && saved.jamEvents?.length === 4 && saved.lastRecordedSequence?.length === 4,
  `saved JSON: ${saved.markers?.length} markers, ${saved.jamEvents?.length} jam events, ${saved.lastRecordedSequence?.length}-step jam`);

// 6. Reload the page and load the project back. VS10 then asks for the video
//    file again (it never stores video); answer with the same clip.
await page.reload();
const chooser = page.waitForEvent("filechooser");
await page.setInputFiles("#projectFileInput", savedPath);
await (await chooser).setFiles(clip);
await page.waitForFunction(() => document.querySelectorAll("#pads .pad:not(.unassigned)").length === 10, null, { timeout: 15000 })
  .catch(() => {});
const reloaded = await page.locator("#pads .pad:not(.unassigned)").count();
const jamMeta = (await page.textContent("#recordedJamMeta")).trim();
check(reloaded === 10 && /^4 hits/.test(jamMeta), `project loaded back: ${reloaded} pads, jam "${jamMeta}"`);

check(errors.length === 0, `no JavaScript errors${errors.length ? ": " + errors.join(" | ") : ""}`);

await browser.close();
console.log(failures ? `\n${failures} check(s) failed.` : "\nAll VS10 checks passed.");
process.exit(failures ? 1 : 0);
