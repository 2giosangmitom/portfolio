---
title: "My Neovim setup: LazyVim with mise instead of Mason"
description: Mason is disabled in my config. Every language server, formatter, and debugger comes from mise, and a 15-line helper wires them into the editor — Vue, Java, and Spring Boot included.
date: 2026-12-30
tags:
  - neovim
  - lua
  - tools
---

My editor runs on [LazyVim](https://www.lazyvim.org), and if you open my config looking for Mason, you will find it switched off. All three packages that come with a default LazyVim install are disabled:

```lua
return {
  { 'mason-org/mason.nvim', enabled = false },
  { 'mason-org/mason-lspconfig.nvim', enabled = false },
  { 'jay-babu/mason-nvim-dap.nvim', enabled = false },
}
```

Every tool the editor needs — language servers, formatters, debuggers, runtimes — comes from [mise](https://mise.jdx.dev), the version manager I already use for everything else on this machine. This is not a purist stance. It started as a practical one: I kept installing the same Node and Java versions twice, once for my shell and once inside the editor, and neither copy knew about the other. One of them was always stale.

## One inventory for the whole machine

My global mise config (`~/.config/mise/config.toml`) is the single list everything else reads from. It is longer than most people expect, because it covers more than the editor:

```toml
[tools]
node = "26"
java = "temurin-25"
pnpm = "latest"
uv = "latest"
neovim = "latest"
rust = "latest"
rust-analyzer = "latest"
lua-language-server = "latest"
stylua = "latest"
oxfmt = "latest"
oxlint = "latest"
ty = "latest"
ruff = "latest"
shfmt = "latest"
```

Only Node and Java are pinned to a major version. Everything else tracks latest on purpose: these are developer tools, and I would rather find out about a breaking change during a deliberate `mise upgrade` than discover six months later that a language server has drifted three majors behind. The risk is real — a Friday upgrade can break a Monday morning — but the fix is equally simple, since the old version is one `mise use` away and the whole setup is reproducible from the dotfiles with `mise install`.

Below the runtimes sits the layer Mason used to own:

- **Language servers:** `vtsls`, `@vue/language-server`, `@tailwindcss/language-server`, `yaml-language-server`, `lua-language-server`, `ty`, `tombi`, `marksman`, the CSS/HTML/JSON servers from `vscode-langservers-extracted`, plus `jdtls` through the vfox backend and the Copilot language server.
- **Formatters and linters:** `stylua`, `oxfmt`, `oxlint`, `ruff`, `google-java-format`, `shfmt`, `markdownlint-cli2`.
- **Debuggers:** `github:microsoft/vscode-js-debug`, and three Java-related VSIX archives installed through mise's `http:` backend — `vscode-java-debug`, `vscode-java-test`, and `vscode-spring-boot`.

Running `mise install` on a fresh machine reproduces all of it. The editor is never part of the bootstrap. That matters more than it sounds: the tools exist at shell level first, so `vtsls` on my PATH in the terminal is the same binary Neovim spawns, same version, no second download hiding in `~/.local/share/nvim/mason` slowly going stale.

## The 15-line glue

Mason's real convenience was never installing things. It was knowing where things were installed. Plugins constantly need a server's install path: for a TypeScript plugin location, a debug adapter entry point, a Java extension bundle. With mise, that question has a command-line answer, so the glue is a small helper in my config (`lua/config/mise.lua`):

```lua
local M = {}

---Get install path of a tool
---@param tool string
---@return string|nil
function M.where(tool)
  local res = vim.system({ 'mise', 'where', tool }, { text = true }):wait()
  if res.code ~= 0 then
    return nil
  end
  return vim.trim(res.stdout)
end

return M
```

`mise where <tool>` prints the install directory, and the rest of the config builds paths from there. Every consumer guards the nil case and bails out quietly, because a missing tool should degrade one feature, not error on startup. Three parts of my setup lean on this helper: Vue, JavaScript debugging, and Java.

## Vue, wired through vtsls

Vue support in LazyVim's TypeScript extra runs on vtsls, and `.vue` files need the Volar TypeScript plugin (`@vue/typescript-plugin`) loaded into the TypeScript server process. The plugin cannot be found by name; vtsls wants an absolute path on disk. That path is exactly what `mise.where` provides:

```lua
table.insert(opts.servers.vtsls.filetypes, 'vue')
LazyVim.extend(opts.servers.vtsls, 'settings.vtsls.tsserver.globalPlugins', {
  {
    name = '@vue/typescript-plugin',
    location = vim.uv.fs_realpath(
      vim.fs.joinpath(mise.where('npm:@vue/language-server'), 'node_modules', '@vue', 'language-server')
    ),
    languages = { 'vue' },
    configNamespace = 'typescript',
    enableForWorkspaceTypeScriptVersions = true,
  },
})
```

Three things happen here. `vue` joins vtsls's filetypes so the server attaches to single-file components at all. The plugin is registered as a global plugin with the language server's install directory resolved through mise — the `npm:@vue/language-server` package is installed by mise, so its `node_modules/@vue/language-server` directory is where the plugin actually lives. And `enableForWorkspaceTypeScriptVersions` lets the plugin load against whatever TypeScript version the project itself declares, which is what stops the classic "Volar version mismatch" errors when a project pins an older TypeScript.

Around that core, the rest of the Vue setup is deliberately boring: Tree-sitter gets `vue`, `css`, and `scss` parsers added to its ensure-installed list, the Tailwind extra gives me the Tailwind language server (also from mise), and `vue_ls` is registered as its own server. Formatting for Vue files goes through the same oxfmt setup I use for Markdown and TOML. The pattern to notice is that none of these pieces know how the tool got onto the machine. They only know how to ask mise where it is.

## Java and Spring Boot, the hard case

Java is where "just disable Mason" stops being a five-minute job, because a usable Java setup in Neovim is really three setups wearing one coat: the language server (jdtls), the debug and test bundles that plug into it, and the Spring Boot extension that provides Lombok and the Boot tooling. LazyVim's Java extra handles the structure through `nvim-jdtls`, but every binary and bundle still has to come from somewhere.

My config takes the server binary from PATH — `vim.fn.exepath('jdtls')` — which resolves to the vfox-provided jdtls that mise installs alongside Temurin Java 25. No path construction at all there. The bundles are the interesting part. The three VS Code Java extensions are installed by mise as `http:` tools, which means each one lands as an unpacked VSIX directory with a `package.json` manifest inside. jdtls expects a list of jar paths in `init_options.bundles`, and those paths are declared in the manifests under `contributes.javaExtensions`. So the config reads each manifest, decodes it, filters to readable files, and hands the resulting list to jdtls.

Spring Boot gets one extra step. Its extension directory contains a Lombok agent jar, and the config globs for it and appends it to the server command:

```lua
table.insert(opts.cmd, string.format('--jvm-arg=-javaagent:%s', lombok_jar))
table.insert(opts.cmd, '--jvm-arg=-Djava.debug.allowUnauthenticatedLoopback=true')
```

Without that agent argument, Lombok-annotated code shows up with phantom errors all over the editor, which is the kind of bug that makes you distrust the whole setup. The loopback flag is there because the debug bundles talk to jdtls over a local socket and newer JDKs are rightly suspicious of unauthenticated loopback connections.

The settings block is where the daily-driver choices live. Source downloads are on for Eclipse, Maven, and Gradle dependencies, so go-to-definition works through library code instead of stopping at a stub. Code lens is on for both implementations and references, signature help is enabled, and parameter-name inlay hints are set to `all` for Java specifically — I keep inlay hints off globally in my lspconfig options because I kept misreading them in TypeScript, but in Java, where method calls carry long argument lists, parameter names earn their keep. Build configuration updates are set to `interactive`, which costs a prompt the first time a Gradle build changes and saves a lot of silent wrongness after that.

Two smaller decisions are worth mentioning because they each cost me an evening once. The `root_dir` is wrapped with a fallback to the file's own directory, so opening a stray `.java` file outside a project still gets a server instead of nothing. And the `language/status` handler is stubbed to a no-op — jdtls broadcasts progress notifications that noice users do not need in their face.

Debugging hooks into the same bundles: when the debug extension resolved successfully, `on_attach` calls jdtls's DAP setup exactly once (guarded by a module-level flag, because `on_attach` fires per buffer and re-registering adapters per buffer caused duplicate configurations). The JavaScript side follows the same pattern in miniature — `mise.where('github:microsoft/vscode-js-debug')` locates the adapter, and nvim-dap gets `node`, `chrome`, and `msedge` configurations all pointing at the one `dapDebugServer.js`, with the plain adapter names rewritten to their `pwa-` counterparts at launch time.

## What LazyVim carries

Underneath all of this the LazyVim configuration itself is unremarkable, which is the point. The extras are languages (clangd, docker, java, json, markdown, python, rust, tailwind, typescript with oxc and vtsls, yaml), linting via the ESLint extra, DAP core, overseer for tasks, inc-rename, mini-surround, the dot and mini-hipatterns utilities, and both AI extras — Copilot native and Sidekick. Completion is blink.cmp with rounded borders on menus and signature help. Noice gets the LSP doc border and incremental rename presets. The shell inside the editor is fish. Python's server is `ty`, set globally in options. My own plugins, sqmeow and nightfall, load in dev mode directly from `~/Projects`, so the config I run is the same code I publish.

## The trade, honestly

The cost is upfront wiring. Every new tool means an entry in the mise config and, occasionally, a few lines of Lua to locate it — the Java extension bundles are the extreme case, and I would not pretend that file is pretty. The gain is that the editor stopped being a special environment with its own private toolchain. One inventory, one version of each tool, working identically in the terminal and in buffers, reproducible from the dotfiles on a new machine with a single command. For a setup I carry between machines and debug at odd hours, that trade is worth it every time.
