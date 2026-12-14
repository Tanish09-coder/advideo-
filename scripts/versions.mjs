#!/usr/bin/env node
/**
 * Video version manager for Sure+ Remotion projects.
 *
 * Saves paired snapshots of:
 *   1. The rendered MP4 in <project>/output/versions/<id>_<filename>.mp4
 *   2. The project's source/audio/config tree in refs/video-versions/<project>/<id>
 *
 * Subcommands:
 *   save ["note"] [--render] [--project <dir>]
 *   list [--project <dir>]
 *   open <id> [--project <dir>]
 *   restore <id> [--no-backup] [--project <dir>]
 *   diff <idA> [idB] [--project <dir>]
 *   delete <id> [--project <dir>]
 */

import crypto from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function runGit(args, options = {}) {
  const {cwd = REPO_ROOT, env = process.env, input, encoding = 'utf8'} = options;
  return execFileSync('git', args, {cwd, env, input, encoding, maxBuffer: 64 * 1024 * 1024});
}

function tryGit(args, options = {}) {
  try {
    return runGit(args, options).trim();
  } catch {
    return null;
  }
}

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function parseCliArgs(argv) {
  const positional = [];
  const flags = {};

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--render' || token === '-r') {
      flags.render = true;
    } else if (token === '--no-backup') {
      flags.noBackup = true;
    } else if (token === '--help' || token === '-h') {
      flags.help = true;
    } else if (token === '--project' || token === '-p') {
      flags.project = argv[++i];
      if (!flags.project) fail('Missing value after --project');
    } else if (token.startsWith('--project=')) {
      flags.project = token.slice('--project='.length);
    } else if (token === '--note' || token === '-m') {
      flags.note = argv[++i];
      if (flags.note === undefined) fail('Missing value after --note');
    } else if (token.startsWith('--note=')) {
      flags.note = token.slice('--note='.length);
    } else if (token === '--video') {
      flags.video = argv[++i];
      if (!flags.video) fail('Missing value after --video');
    } else if (token.startsWith('--video=')) {
      flags.video = token.slice('--video='.length);
    } else {
      positional.push(token);
    }
  }

  return {positional, flags};
}

/**
 * Resolves the target Remotion project directory, relative prefix, and output MP4 path.
 */
function resolveProject(projectFlag) {
  let projectDir;
  if (!projectFlag) {
    projectDir = fs.existsSync(path.join(process.cwd(), 'package.json'))
      ? process.cwd()
      : REPO_ROOT;
  } else if (projectFlag === 'root' || projectFlag === '.') {
    projectDir = REPO_ROOT;
  } else {
    projectDir = path.resolve(REPO_ROOT, projectFlag);
  }

  const pkgPath = path.join(projectDir, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    fail(`No package.json found in target project: ${projectDir}`);
  }

  const relFromRoot = path.relative(REPO_ROOT, projectDir).split(path.sep).join('/');
  const isRoot = relFromRoot === '' || relFromRoot === '.';
  const projectRel = isRoot ? '.' : relFromRoot;
  const projectSlug = isRoot ? 'root' : projectRel.replace(/[^a-zA-Z0-9_-]/g, '-');

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const outputVideoRel = detectOutputVideo(pkg, projectDir);

  return {
    projectDir,
    projectRel,
    projectSlug,
    isRoot,
    pkg,
    outputVideoRel,
    outputVideoAbs: path.join(projectDir, outputVideoRel),
    versionsDir: path.join(projectDir, 'output', 'versions'),
    manifestPath: path.join(projectDir, 'output', 'versions', 'manifest.json'),
  };
}

function detectOutputVideo(pkg, projectDir) {
  const buildScript = pkg?.scripts?.build ?? '';
  const match = buildScript.match(/([^\s"']+\.mp4)\b/);
  if (match) return match[1];

  const outputDir = path.join(projectDir, 'output');
  if (fs.existsSync(outputDir)) {
    const mp4 = fs.readdirSync(outputDir).find((f) => f.endsWith('.mp4'));
    if (mp4) return `output/${mp4}`;
  }
  fail(`Could not determine output .mp4 path from package.json build script in ${projectDir}`);
}

/**
 * Computes git pathspecs scoped strictly to the target project (excluding output/).
 * When targeting the repo root, sibling subprojects and voice-samples are excluded.
 */
function getProjectPathspecs(ctx) {
  if (!ctx.isRoot) {
    return ['--', ctx.projectRel, `:!${ctx.projectRel}/output`];
  }

  const exclusions = [':!output'];
  for (const entry of fs.readdirSync(REPO_ROOT, {withFileTypes: true})) {
    if (!entry.isDirectory()) continue;
    const name = entry.name;
    if (name === '.git' || name === 'node_modules' || name === 'src' || name === 'public' || name === 'scripts' || name === 'output') {
      continue;
    }
    const subPkg = path.join(REPO_ROOT, name, 'package.json');
    if (fs.existsSync(subPkg) || name === 'voice-samples') {
      exclusions.push(`:!${name}`);
    }
  }
  return ['--', '.', ...exclusions];
}

function listProjectWorkingFiles(ctx) {
  const pathspecs = getProjectPathspecs(ctx);
  const raw = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard', ...pathspecs],
    {cwd: REPO_ROOT, maxBuffer: 64 * 1024 * 1024},
  );
  return raw
    .toString('utf8')
    .split('\0')
    .filter((p) => p.length > 0 && fs.existsSync(path.join(REPO_ROOT, p)));
}

function withTempIndex(fn) {
  const tmpIndex = path.join(
    os.tmpdir(),
    `advideo-git-index-${process.pid}-${crypto.randomBytes(6).toString('hex')}`,
  );
  const env = {...process.env, GIT_INDEX_FILE: tmpIndex};
  try {
    return fn(env);
  } finally {
    if (fs.existsSync(tmpIndex)) fs.unlinkSync(tmpIndex);
  }
}

function buildProjectTree(ctx) {
  const files = listProjectWorkingFiles(ctx);
  if (files.length === 0) {
    fail(`No project files found for ${ctx.projectSlug}`);
  }
  return withTempIndex((env) => {
    const input = Buffer.from(`${files.join('\0')}\0`, 'utf8');
    execFileSync('git', ['update-index', '--add', '--replace', '-z', '--stdin'], {
      cwd: REPO_ROOT,
      env,
      input,
      maxBuffer: 64 * 1024 * 1024,
    });
    return runGit(['write-tree'], {env}).trim();
  });
}

function sha256File(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function loadManifest(ctx) {
  if (!fs.existsSync(ctx.manifestPath)) return [];
  const parsed = JSON.parse(fs.readFileSync(ctx.manifestPath, 'utf8'));
  return Array.isArray(parsed) ? parsed : [];
}

function saveManifest(ctx, entries) {
  fs.mkdirSync(ctx.versionsDir, {recursive: true});
  fs.writeFileSync(ctx.manifestPath, `${JSON.stringify(entries, null, 2)}\n`, 'utf8');
}

function nextVersionId(manifest) {
  let maxNum = 0;
  for (const item of manifest) {
    const m = /^v(\d+)$/i.exec(item.id);
    if (m) maxNum = Math.max(maxNum, Number.parseInt(m[1], 10));
  }
  return `v${String(maxNum + 1).padStart(3, '0')}`;
}

function resolveVersionEntry(manifest, rawId) {
  if (!rawId) fail('Please specify a version ID (e.g., v001).');
  const trimmed = rawId.trim().toLowerCase();
  if (trimmed === 'latest') {
    if (manifest.length === 0) fail('No saved versions exist yet.');
    return manifest[manifest.length - 1];
  }
  if (trimmed === 'prev' || trimmed === 'previous') {
    if (manifest.length < 2) fail('Need at least two saved versions to select "prev".');
    return manifest[manifest.length - 2];
  }
  const normalized = /^\d+$/.test(trimmed)
    ? `v${trimmed.padStart(3, '0')}`
    : /^v\d+$/i.test(trimmed)
      ? `v${trimmed.slice(1).padStart(3, '0')}`
      : trimmed;

  const found = manifest.find((e) => e.id.toLowerCase() === normalized || e.id.toLowerCase() === trimmed);
  if (!found) {
    const available = manifest.map((e) => e.id).join(', ') || '(none)';
    fail(`Version "${rawId}" not found. Available: ${available}`);
  }
  return found;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function runRender(ctx) {
  console.log(`Rendering ${ctx.projectSlug} via "npm run build"...`);
  const res = spawnSync('npm', ['run', 'build'], {
    cwd: ctx.projectDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    fail(`Render failed in ${ctx.projectSlug} (exit code ${res.status ?? 1}).`);
  }
}

function cmdSave(ctx, positional, flags) {
  if (flags.video) {
    ctx.outputVideoRel = flags.video;
    ctx.outputVideoAbs = path.join(ctx.projectDir, flags.video);
  }
  if (flags.render) {
    runRender(ctx);
  }
  if (!fs.existsSync(ctx.outputVideoAbs)) {
    fail(
      `Rendered video not found at ${ctx.outputVideoAbs}. Run "npm run build" or pass --render.`,
    );
  }

  const manifest = loadManifest(ctx);
  const id = nextVersionId(manifest);
  const note = (flags.note ?? positional.join(' ')).trim() || `Snapshot ${id}`;
  const treeSha = buildProjectTree(ctx);

  const prevCommit =
    manifest.length > 0 ? tryGit(['rev-parse', '--verify', manifest[manifest.length - 1].gitRef]) : null;
  const baseHead = tryGit(['rev-parse', '--verify', 'HEAD']);
  const parentArgs = prevCommit ? ['-p', prevCommit] : baseHead ? ['-p', baseHead] : [];

  const commitMsg = `Video version ${id} (${ctx.projectSlug}): ${note}`;
  const commitSha = runGit(['commit-tree', treeSha, ...parentArgs, '-m', commitMsg]).trim();
  const gitRef = `refs/video-versions/${ctx.projectSlug}/${id}`;
  runGit(['update-ref', gitRef, commitSha]);

  fs.mkdirSync(ctx.versionsDir, {recursive: true});
  const baseMp4Name = path.basename(ctx.outputVideoAbs);
  const versionedMp4Name = `${id}_${baseMp4Name}`;
  const versionedMp4Abs = path.join(ctx.versionsDir, versionedMp4Name);
  fs.copyFileSync(ctx.outputVideoAbs, versionedMp4Abs);

  const stat = fs.statSync(versionedMp4Abs);
  const entry = {
    id,
    note,
    createdAt: new Date().toISOString(),
    project: ctx.projectSlug,
    gitRef,
    gitCommit: commitSha,
    treeSha,
    videoFile: versionedMp4Name,
    outputPath: ctx.outputVideoRel,
    sizeBytes: stat.size,
    videoSha256: sha256File(versionedMp4Abs),
  };

  manifest.push(entry);
  saveManifest(ctx, manifest);

  console.log(`Saved ${id} (${ctx.projectSlug})`);
  console.log(`  Note:   ${note}`);
  console.log(`  Video:  ${path.relative(REPO_ROOT, versionedMp4Abs)} (${formatBytes(stat.size)})`);
  console.log(`  GitRef: ${gitRef} -> ${commitSha.slice(0, 7)}`);
  return entry;
}

function cmdList(ctx) {
  const manifest = loadManifest(ctx);
  if (manifest.length === 0) {
    console.log(`No saved versions for ${ctx.projectSlug}. Run "npm run version:save -- \\"note\\"" to create v001.`);
    return;
  }

  const currentTree = buildProjectTree(ctx);
  const currentVideoSha = sha256File(ctx.outputVideoAbs);

  console.log(`Versions for ${ctx.projectSlug} (${manifest.length}):`);
  for (const item of manifest) {
    const codeMatch = item.treeSha === currentTree;
    const videoMatch = item.videoSha256 && currentVideoSha === item.videoSha256;
    const marker = codeMatch && videoMatch ? '* [active]' : codeMatch ? '~ [code matches]' : ' ';
    const when = item.createdAt.replace('T', ' ').slice(0, 19);
    const size = formatBytes(item.sizeBytes ?? 0);
    console.log(
      `${marker.padEnd(16)} ${item.id}  ${when}  ${size.padStart(8)}  ${item.note}`,
    );
  }
}

function cmdOpen(ctx, positional) {
  const manifest = loadManifest(ctx);
  const entry = resolveVersionEntry(manifest, positional[0] ?? 'latest');
  const videoAbs = path.join(ctx.versionsDir, entry.videoFile);
  if (!fs.existsSync(videoAbs)) {
    fail(`Archived video missing: ${videoAbs}`);
  }

  const cmd =
    process.platform === 'darwin'
      ? 'open'
      : process.platform === 'win32'
        ? 'cmd'
        : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', videoAbs] : [videoAbs];
  const res = spawnSync(cmd, args, {stdio: 'inherit'});
  if (res.status !== 0) {
    fail(`Failed to open ${videoAbs}`);
  }
  console.log(`Opened ${entry.id}: ${path.relative(REPO_ROOT, videoAbs)}`);
}

function pruneEmptyDirs(startDir, stopDir) {
  let current = startDir;
  while (current !== stopDir && current.startsWith(stopDir + path.sep)) {
    if (!fs.existsSync(current)) {
      current = path.dirname(current);
      continue;
    }
    const entries = fs.readdirSync(current);
    if (entries.length > 0) break;
    fs.rmdirSync(current);
    current = path.dirname(current);
  }
}

function cmdRestore(ctx, positional, flags) {
  const manifest = loadManifest(ctx);
  const target = resolveVersionEntry(manifest, positional[0]);
  const targetCommit = tryGit(['rev-parse', '--verify', target.gitRef]) ?? target.gitCommit;
  if (tryGit(['cat-file', '-t', targetCommit]) !== 'commit') {
    fail(`Snapshot commit ${targetCommit} (${target.gitRef}) is missing from git objects.`);
  }

  const archivedVideoAbs = path.join(ctx.versionsDir, target.videoFile);
  if (!fs.existsSync(archivedVideoAbs)) {
    fail(`Archived video missing: ${archivedVideoAbs}`);
  }

  // Safety auto-backup if working files or current MP4 differ from the latest saved version.
  const latest = manifest[manifest.length - 1];
  const currentTree = buildProjectTree(ctx);
  const currentVideoSha = sha256File(ctx.outputVideoAbs);
  const matchesLatest =
    latest &&
    latest.treeSha === currentTree &&
    (!fs.existsSync(ctx.outputVideoAbs) || currentVideoSha === latest.videoSha256);

  if (!flags.noBackup && !matchesLatest && fs.existsSync(ctx.outputVideoAbs)) {
    console.log(`Saving auto-backup before restoring ${target.id}...`);
    cmdSave(ctx, [`Auto-backup before restoring ${target.id}`], {});
  }

  // Remove any files in this project's scope that do not exist in the target snapshot.
  const targetFilesRaw = execFileSync(
    'git',
    ['ls-tree', '-r', '-z', '--name-only', targetCommit],
    {cwd: REPO_ROOT, maxBuffer: 64 * 1024 * 1024},
  );
  const targetFiles = new Set(
    targetFilesRaw
      .toString('utf8')
      .split('\0')
      .filter(Boolean),
  );

  const currentFiles = listProjectWorkingFiles(ctx);
  for (const relPath of currentFiles) {
    if (!targetFiles.has(relPath)) {
      const absPath = path.join(REPO_ROOT, relPath);
      if (fs.existsSync(absPath)) {
        fs.unlinkSync(absPath);
        pruneEmptyDirs(path.dirname(absPath), ctx.projectDir);
      }
    }
  }

  // Restore files from target snapshot without touching .git/index or HEAD.
  withTempIndex((env) => {
    runGit(['read-tree', targetCommit], {env});
    runGit(['checkout-index', '-a', '-f'], {env});
  });

  // Restore the archived MP4 back to the active output path.
  const destOutputAbs = target.outputPath
    ? path.join(ctx.projectDir, target.outputPath)
    : ctx.outputVideoAbs;
  fs.mkdirSync(path.dirname(destOutputAbs), {recursive: true});
  fs.copyFileSync(archivedVideoAbs, destOutputAbs);

  console.log(`Restored ${target.id} (${ctx.projectSlug}): "${target.note}"`);
  console.log(`  Source: restored ${targetFiles.size} files from ${target.gitRef}`);
  console.log(`  Video:  ${path.relative(REPO_ROOT, destOutputAbs)}`);
}

function cmdDiff(ctx, positional) {
  const manifest = loadManifest(ctx);
  if (manifest.length === 0) fail(`No saved versions for ${ctx.projectSlug}.`);

  const idA = positional[0];
  const idB = positional[1];
  const entryA = resolveVersionEntry(manifest, idA);
  const commitA = tryGit(['rev-parse', '--verify', entryA.gitRef]) ?? entryA.gitCommit;

  let labelB;
  let diffOutput;
  if (idB) {
    const entryB = resolveVersionEntry(manifest, idB);
    const commitB = tryGit(['rev-parse', '--verify', entryB.gitRef]) ?? entryB.gitCommit;
    labelB = entryB.id;
    diffOutput = runGit(['diff', '--stat', '-p', commitA, commitB]);
  } else {
    const workingTree = buildProjectTree(ctx);
    labelB = 'working-tree';
    diffOutput = runGit(['diff', '--stat', '-p', commitA, workingTree]);
  }

  console.log(`Diff ${entryA.id} -> ${labelB} (${ctx.projectSlug}):`);
  console.log(diffOutput.trim() || '(no source differences)');
}

function cmdDelete(ctx, positional) {
  const manifest = loadManifest(ctx);
  const target = resolveVersionEntry(manifest, positional[0]);
  const remaining = manifest.filter((e) => e.id !== target.id);

  const archivedVideoAbs = path.join(ctx.versionsDir, target.videoFile);
  if (fs.existsSync(archivedVideoAbs)) {
    fs.unlinkSync(archivedVideoAbs);
  }
  tryGit(['update-ref', '-d', target.gitRef]);
  saveManifest(ctx, remaining);
  console.log(`Deleted ${target.id} (${ctx.projectSlug}).`);
}

function printHelp() {
  console.log(`Usage: node scripts/versions.mjs <command> [args] [options]

Commands:
  save ["note"]          Save current source + rendered MP4 as next version
  list                   List saved versions and show active match
  open [id]              Play archived MP4 for <id> (defaults to latest)
  restore <id>           Restore source files and MP4 to <id> (auto-backs up first)
  diff <idA> [idB]       Show diff between <idA> and <idB> (or current working tree)
  delete <id>            Remove a saved version and its git snapshot ref

Options:
  --render, -r           Run "npm run build" before saving
  --project, -p <dir>    Target project (root, 45s-hinglish, digital-billing, digital-billing-voiced, lost-time)
  --note, -m <text>      Version description
  --no-backup            Skip automatic backup before restore`);
}

function main() {
  const {positional, flags} = parseCliArgs(process.argv.slice(2));
  const command = positional[0];
  if (flags.help || !command || command === 'help') {
    printHelp();
    return;
  }

  const ctx = resolveProject(flags.project);
  const rest = positional.slice(1);

  switch (command) {
    case 'save':
      cmdSave(ctx, rest, flags);
      break;
    case 'list':
      cmdList(ctx);
      break;
    case 'open':
      cmdOpen(ctx, rest);
      break;
    case 'restore':
      cmdRestore(ctx, rest, flags);
      break;
    case 'diff':
      cmdDiff(ctx, rest);
      break;
    case 'delete':
      cmdDelete(ctx, rest);
      break;
    default:
      fail(`Unknown command "${command}". Run with --help to see usage.`);
  }
}

main();
