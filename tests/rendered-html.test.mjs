import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the VECTOR application shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>VECTOR — A financial life simulator<\/title>/i);
  assert.match(html, /eight weeks, two moves each/i);
  assert.match(html, /class="vector-shell"/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/i);
});

test("ships a data-driven eight-week financial-type game", async () => {
  const [events, map, store, rules, packageJson, netlify] = await Promise.all([
    readFile(new URL("../game-data/events.json", import.meta.url), "utf8"),
    readFile(new URL("../public/maps/town.tmj", import.meta.url), "utf8"),
    readFile(new URL("../lib/game-store.ts", import.meta.url), "utf8"),
    readFile(new URL("../game-data/game-rules.ts", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../netlify.toml", import.meta.url), "utf8"),
  ]);

  const eventData = JSON.parse(events);
  const mapData = JSON.parse(map);
  assert.ok(eventData.length >= 10);
  assert.equal(mapData.type, "map");
  assert.equal(mapData.layers[0].objects.length, 7);
  assert.match(rules, /MAX_WEEKS = 8/);
  assert.match(rules, /planner/);
  assert.match(rules, /protector/);
  assert.match(rules, /builder/);
  assert.match(rules, /balancer/);
  assert.match(rules, /improviser/);
  assert.match(store, /phase: "debrief"/);
  assert.match(store, /createJSONStorage\(\(\) => localStorage\)/);
  assert.match(packageJson, /"phaser"/);
  assert.match(packageJson, /"zustand"/);
  assert.match(netlify, /build:netlify/);
});
