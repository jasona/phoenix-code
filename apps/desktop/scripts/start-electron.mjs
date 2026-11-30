import * as NodeChildProcess from "node:child_process";
import * as NodeOS from "node:os";
import * as NodePath from "node:path";
import * as NodeURL from "node:url";

import { desktopDir, resolveElectronLaunchCommand } from "./electron-launcher.mjs";

export function resolveStartElectronEnv(env = process.env, homeDirectory = NodeOS.homedir()) {
  const childEnv = { ...env };
  delete childEnv.ELECTRON_RUN_AS_NODE;
  if (!childEnv.T3CODE_HOME?.trim()) {
    childEnv.T3CODE_HOME = NodePath.join(homeDirectory, ".phoenix");
  }
  return childEnv;
}

if (
  process.argv[1] &&
  NodeURL.pathToFileURL(NodePath.resolve(process.argv[1])).href === import.meta.url
) {
  NodeChildProcess.execFileSync(
    process.execPath,
    [NodePath.join(desktopDir, "scripts/build-browser-secret.mjs")],
    { stdio: "inherit" },
  );
  NodeChildProcess.execFileSync(
    process.execPath,
    [NodePath.join(desktopDir, "scripts/build-apple-speech.mjs")],
    { stdio: "inherit" },
  );

  const childEnv = resolveStartElectronEnv(process.env);
  const electronCommand = resolveElectronLaunchCommand(["dist-electron/boot.cjs"]);
  const child = NodeChildProcess.spawn(electronCommand.electronPath, electronCommand.args, {
    stdio: "inherit",
    cwd: desktopDir,
    env: childEnv,
  });

  child.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 0);
  });
}
