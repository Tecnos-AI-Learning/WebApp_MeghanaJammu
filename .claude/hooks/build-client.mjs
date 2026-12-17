// PostToolUse hook: after Claude edits a file in client/src, build the client.
// Claude Code sends the finished tool call as JSON on stdin.
// Exit code 0 = fine. Exit code 2 = show the error to Claude.
// The edit has already happened, so this hook cannot undo it.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const clientDir = path.join(import.meta.dirname, '..', '..', 'client');
const srcDir = path.join(clientDir, 'src');

const { tool_input } = JSON.parse(readFileSync(0, 'utf8'));

// The path from client/src to the file starts with ".." when the file is
// outside client/src (or is a full path when it is on another drive).
const relative = path.relative(srcDir, tool_input.file_path);
if (relative.startsWith('..') || path.isAbsolute(relative)) {
  process.exit(0);
}

try {
  // execSync uses cmd.exe on Windows, which can find npm.cmd.
  execSync('npm run build', {
    cwd: clientDir,
    encoding: 'utf8',
    stdio: 'pipe', // keep the output, so it can be shown if the build fails
    timeout: 60_000,
    env: { ...process.env, NO_COLOR: '1' },
  });
} catch (err) {
  console.error(`The client build failed after this edit:\n${err.stdout}\n${err.stderr || err.message}`);
  process.exit(2);
}
