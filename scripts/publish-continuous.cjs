const { createHash, randomUUID } = require("node:crypto");
const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const { version } = require("../package.json");

const tag = "continuous";
const dmg = "NodeModulesCleaner_aarch64.dmg";
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");

async function find(request) {
  try {
    return (await request).data;
  } catch (error) {
    if (error.status !== 404) throw error;
  }
}

module.exports = async function publish({ github, context, core }, directory = "artifacts") {
  const { repo, sha, ref, eventName, runId } = context;
  if (ref !== "refs/heads/main" || !["push", "workflow_dispatch"].includes(eventName)) return;
  const { git, repos } = github.rest;
  const head = async () => (await git.getRef({ ...repo, ref: "heads/main" })).data.object.sha;
  const skip = () => core.notice("A newer commit is on main. Skipping this build.");
  if (await head() !== sha) return skip();

  const short = sha.slice(0, 7);
  const input = `NodeModulesCleaner_${version}_${short}_aarch64.dmg`;
  const [bytes, checksum] = await Promise.all([
    readFile(join(directory, input)),
    readFile(join(directory, input + ".sha256"), "utf8"),
  ]);
  const hash = sha256(bytes);
  if (!bytes.length || checksum.trimEnd() !== `${hash}  ${input}`) {
    throw new Error("DMG checksum mismatch");
  }
  const files = [
    { name: dmg, data: bytes, type: "application/octet-stream" },
    { name: dmg + ".sha256", data: Buffer.from(`${hash}  ${dmg}\n`), type: "text/plain" },
  ];
  const [current, previous] = await Promise.all([
    find(repos.getReleaseByTag({ ...repo, tag })),
    find(git.getRef({ ...repo, ref: `tags/${tag}` })),
  ]);
  if (Boolean(current) !== Boolean(previous) || (current && (!current.prerelease || current.immutable))) {
    throw new Error("The continuous tag must belong to a mutable pre-release.");
  }

  const base = `https://github.com/${repo.owner}/${repo.repo}`;
  const link = `${base}/releases/download/${tag}/${dmg}`;
  const details = {
    tag_name: tag, target_commitish: sha, prerelease: true, make_latest: "false",
    name: "NodeModulesCleaner · 最新开发版 / Latest development build",
    body: [
      `**[下载 DMG / Download for Mac](${link})** · [SHA-256](${link}.sha256)`,
      "Apple silicon · macOS 12.3+",
      "此开发版随 main 更新。采用 ad hoc 签名，未经 Apple 公证。",
      "This development build tracks main. It is ad hoc signed and has not been notarized by Apple.",
      `[提交 / Commit ${short}](${base}/commit/${sha}) · [GitHub Actions](${base}/actions/runs/${runId}) · [正式版 / Stable release](${base}/releases/latest)`,
      `SHA-256\n\n    ${hash}`,
    ].join("\n\n"),
  };
  const release = current ?? (await repos.createRelease({ ...repo, ...details, draft: true })).data;
  const target = { ...repo, release_id: release.id };
  const rename = (id, name) => repos.updateReleaseAsset({ ...repo, asset_id: id, name });
  const remove = id => repos.deleteReleaseAsset({ ...repo, asset_id: id });
  const moveTag = commit => git.updateRef({ ...repo, ref: `tags/${tag}`, sha: commit, force: true });
  const token = randomUUID();
  const uploaded = [];
  const replaced = [];
  let moved = false;

  async function rollback() {
    const warn = error => core.warning(`Release cleanup failed: ${error.message}`);
    if (moved) await moveTag(previous.object.sha).catch(warn);
    if (!current) return repos.deleteRelease(target).catch(warn);
    await Promise.all(uploaded.map(id => remove(id).catch(warn)));
    await Promise.all(replaced.map(({ id, name }) => rename(id, name).catch(warn)));
  }

  // Keep both working downloads until both replacements have finished uploading.
  try {
    const results = await Promise.allSettled(files.map(async ({ name, data, type }) => {
      const { data: asset } = await repos.uploadReleaseAsset({
        ...target, name: current ? `${name}.upload-${token}` : name, data,
        headers: { "content-type": type, "content-length": data.length },
      });
      uploaded.push(asset.id);
      if (asset.state !== "uploaded" || asset.size !== data.length ||
          (asset.digest && asset.digest !== "sha256:" + sha256(data))) {
        throw new Error(`Invalid uploaded asset: ${name}`);
      }
      return asset.id;
    }));
    const failure = results.find(result => result.status === "rejected");
    if (failure) throw failure.reason;
    if (await head() !== sha) {
      await rollback();
      return skip();
    }

    if (current) {
      for (const [index, { name }] of files.entries()) {
        const old = current.assets.find(asset => asset.name === name);
        if (old) {
          await rename(old.id, `${name}.previous-${token}`);
          replaced.push({ id: old.id, name });
        }
        await rename(results[index].value, name);
      }
      // Changing target_commitish on a release does not move an existing Git tag.
      if (previous.object.sha !== sha) {
        await moveTag(sha);
        moved = true;
      }
    }
    await repos.updateRelease({ ...target, ...details, draft: false });
  } catch (error) {
    await rollback();
    throw error;
  }

  await Promise.all(replaced.map(({ id }) => remove(id).catch(error => core.warning(error.message))));
  core.notice(`Published ${short} at ${link}`);
};
