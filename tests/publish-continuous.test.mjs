import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import pkg from "../package.json" with { type: "json" };
import publish from "../scripts/publish-continuous.cjs";

const sha = "a".repeat(40);
const previous = "b".repeat(40);
const context = {
  repo: { owner: "volunteer1024", repo: "NodeModulesCleaner" },
  sha, ref: "refs/heads/main", runId: 123, eventName: "push",
};
const input = `NodeModulesCleaner_${pkg.version}_${sha.slice(0, 7)}_aarch64.dmg`;
const dmg = "NodeModulesCleaner_aarch64.dmg";
const checksum = `${dmg}.sha256`;
const bytes = "sample disk image";
const digest = createHash("sha256").update(bytes).digest("hex");
const oldFiles = { [dmg]: "old image", [checksum]: "old checksum" };
const newFiles = { [dmg]: bytes, [checksum]: `${digest}  ${dmg}\n` };

function response(data) {
  if (!data) throw Object.assign(new Error("Not found"), { status: 404 });
  return { data: structuredClone(data) };
}

async function fixture(t, { first = false, corrupt = false, head = sha, advanceMain = false, failure } = {}) {
  const directory = await mkdtemp(join(tmpdir(), "nmc-release-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await Promise.all([
    writeFile(join(directory, input), corrupt ? "damaged" : bytes),
    writeFile(join(directory, input + ".sha256"), `${digest}  ${input}\n`),
  ]);

  let id = 0;
  const assets = [];
  function add(name, body) {
    const asset = { id: ++id, name, body, size: Buffer.byteLength(body), state: "uploaded" };
    assets.push(asset);
    return asset;
  }
  if (!first) for (const [name, body] of Object.entries(oldFiles)) add(name, body);
  const files = () => Object.fromEntries(assets.map(({ name, body }) => [name, body]));
  const refs = { "heads/main": head, "tags/continuous": first ? null : previous };
  let release = first ? null : { id: 42, tag_name: "continuous", draft: false, prerelease: true };
  const uploads = [];
  const git = {
    async getRef({ ref }) { return response(refs[ref] && { object: { sha: refs[ref] } }); },
    async updateRef({ ref, sha }) {
      assert.equal(ref, "tags/continuous");
      refs[ref] = sha;
      return response({ object: { sha } });
    },
  };
  const repos = {
    async getReleaseByTag({ tag }) {
      assert.equal(tag, "continuous");
      return response(release && { ...release, assets });
    },
    async createRelease(options) {
      assert.equal(release, null);
      assert.equal(options.draft, true);
      assert.equal(options.prerelease, true);
      release = { ...options, id: 42 };
      return response({ ...release, assets });
    },
    async updateRelease({ release_id, ...patch }) {
      assert.equal(release_id, release.id);
      if (failure === "metadata") {
        assert.equal(refs["tags/continuous"], sha);
        assert.equal(files()[dmg], bytes);
        throw new Error("metadata failed");
      }
      Object.assign(release, patch);
      if (!release.draft) refs["tags/continuous"] ??= release.target_commitish;
      return response({ ...release, assets });
    },
    async uploadReleaseAsset({ release_id, name, data }) {
      assert.equal(release_id, release.id);
      uploads.push(name);
      if (advanceMain) refs["heads/main"] = "c".repeat(40);
      if (!first) for (const [key, value] of Object.entries(oldFiles)) assert.equal(files()[key], value);
      if (failure === "upload" && name.startsWith(checksum)) throw new Error("upload failed");
      return response(add(name, Buffer.from(data).toString()));
    },
    async updateReleaseAsset({ asset_id, name }) {
      assert.ok(!assets.some(asset => asset.name === name));
      const asset = assets.find(asset => asset.id === asset_id);
      asset.name = name;
      return response(asset);
    },
    async deleteReleaseAsset({ asset_id }) {
      const index = assets.findIndex(asset => asset.id === asset_id);
      assert.notEqual(index, -1);
      assets.splice(index, 1);
    },
    async deleteRelease({ release_id }) {
      assert.equal(release_id, release.id);
      assert.ok(release.draft);
      release = null;
    },
  };
  const github = { rest: { git, repos } };
  const core = { info() {}, notice() {}, warning() {} };
  return {
    run: overrides => publish({ github, context: { ...context, ...overrides }, core }, directory),
    files, uploads, refs, get release() { return release; },
  };
}

for (const first of [true, false]) {
  test(first ? "publishes the first continuous build from a draft" : "replaces both assets on the existing prerelease", async t => {
    const repo = await fixture(t, { first });
    await repo.run();
    assert.equal(repo.release.tag_name, "continuous");
    assert.equal(repo.release.draft, false);
    assert.equal(repo.release.prerelease, true);
    assert.equal(repo.release.make_latest, "false");
    assert.equal(repo.refs["tags/continuous"], sha);
    assert.deepEqual(repo.files(), newFiles);
  });
}

test("rejects a damaged DMG before uploading", async t => {
  const repo = await fixture(t, { corrupt: true });
  await assert.rejects(repo.run(), /checksum|sha-?256/i);
  assert.deepEqual(repo.uploads, []);
});

test("skips builds superseded on main", async t => {
  const repo = await fixture(t, { head: "c".repeat(40) });
  await repo.run();
  assert.deepEqual(repo.uploads, []);
  assert.equal(repo.refs["tags/continuous"], previous);
});

for (const first of [true, false]) {
  test(`a push during upload discards the ${first ? "draft" : "staged assets"} without failing CI`, async t => {
    const repo = await fixture(t, { first, advanceMain: true });
    await repo.run({ eventName: "workflow_dispatch" });
    assert.equal(repo.uploads.length, 2);
    if (first) assert.equal(repo.release, null);
    else assert.deepEqual(repo.files(), oldFiles);
    assert.equal(repo.refs["tags/continuous"], first ? null : previous);
  });
}

test("pull requests and tag pushes do not publish", async t => {
  const repo = await fixture(t);
  await repo.run({ eventName: "pull_request" });
  await repo.run({ ref: "refs/tags/v1.0.0" });
  assert.deepEqual(repo.uploads, []);
  assert.equal(repo.refs["tags/continuous"], previous);
});

test("refuses to replace a stable release", async t => {
  const repo = await fixture(t);
  repo.release.prerelease = false;
  await assert.rejects(repo.run(), /pre-release/);
  assert.deepEqual(repo.uploads, []);
});

for (const failure of ["upload", "metadata"]) {
  test(`a failed ${failure} update preserves both previous downloads and the tag`, async t => {
    const repo = await fixture(t, { failure });
    await assert.rejects(repo.run(), new RegExp(`${failure} failed`));
    assert.deepEqual(repo.files(), oldFiles);
    assert.equal(repo.refs["tags/continuous"], previous);
  });
}
