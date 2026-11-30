import * as NodePath from "node:path";

import { assert, describe, it } from "vite-plus/test";

import { resolveStartElectronEnv } from "./start-electron.mjs";

describe("start-electron environment", () => {
  const homeDirectory = NodePath.join(NodePath.sep, "home", "tester");
  const defaultPhoenixHome = NodePath.join(homeDirectory, ".phoenix");

  it("defaults T3CODE_HOME to ~/.phoenix when unset or blank", () => {
    assert.equal(resolveStartElectronEnv({}, homeDirectory).T3CODE_HOME, defaultPhoenixHome);
    assert.equal(
      resolveStartElectronEnv({ T3CODE_HOME: "" }, homeDirectory).T3CODE_HOME,
      defaultPhoenixHome,
    );
    assert.equal(
      resolveStartElectronEnv({ T3CODE_HOME: "   " }, homeDirectory).T3CODE_HOME,
      defaultPhoenixHome,
    );
  });

  it("preserves an explicit T3CODE_HOME", () => {
    const customHome = NodePath.join(homeDirectory, "custom-t3");
    assert.equal(
      resolveStartElectronEnv({ T3CODE_HOME: customHome }, homeDirectory).T3CODE_HOME,
      customHome,
    );
  });

  it("strips ELECTRON_RUN_AS_NODE while preserving other env vars", () => {
    const result = resolveStartElectronEnv(
      { ELECTRON_RUN_AS_NODE: "1", PATH: "/usr/bin", FOO: "bar" },
      homeDirectory,
    );
    assert.equal("ELECTRON_RUN_AS_NODE" in result, false);
    assert.equal(result.PATH, "/usr/bin");
    assert.equal(result.FOO, "bar");
    assert.equal(result.T3CODE_HOME, defaultPhoenixHome);
  });
});
