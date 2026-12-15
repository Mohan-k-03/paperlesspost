import { spawn } from "node:child_process";

const apiProcess = spawn(process.execPath, ["server/index.js"], {
  stdio: "inherit",
});

const viteProcess = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js"],
  { stdio: "inherit" },
);

let shuttingDown = false;

function stopChildren() {
  if (shuttingDown) return;
  shuttingDown = true;
  apiProcess.kill();
  viteProcess.kill();
}

apiProcess.on("exit", (code) => {
  if (!shuttingDown && code !== null && code !== 0) {
    viteProcess.kill();
  }
});

viteProcess.on("exit", (code) => {
  stopChildren();
  process.exitCode = code ?? 0;
});

process.on("SIGINT", stopChildren);
process.on("SIGTERM", stopChildren);
