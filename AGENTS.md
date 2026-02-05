**Agents Guide**

- Purpose: instructions for agentic coding agents working in this repository (`cv_debug_mate_cpp`). Keep changes small, test locally, and follow the repository's existing conventions.

- Root commands: use `package.json` scripts. See `package.json` for exact scripts.

Build / Lint / Test
- Install deps: `npm install`
- Build extension (type-check + bundle): `npm run compile` (runs `tsc --noEmit` then `esbuild`)
- Watch (dev): `npm run watch` (runs `esbuild` + `tsc` in watch)
- Run type-check only: `npm run check-types`
- Package (production build): `npm run package`
- Lint: `npm run lint` (runs `eslint src` using `eslint.config.mjs`)
- Compile tests: `npm run compile-tests` (outputs compiled tests into `out/`)
- Full test (extension test harness): `npm test` (runs `vscode-test`; `pretest` will compile tests and run lint)

Run a single test
- Recommended (fast, uses compiled tests):
  1. `npm run compile-tests` (creates `out/test/*.js`)
  2. `npx mocha "out/test/<file>.js" --grep "<test name regex>"`  
     - Example: `npx mocha "out/test/extension.test.js" --grep "Sample test"`
  - Notes: `mocha` is not a repo devDependency by default; `npx` will fetch it on demand. Running compiled tests avoids the VS Code test harness and is useful for unit logic checks.

- VS Code integration (extension tests):
  - `npm test` runs the extension tests inside a headless VS Code via `@vscode/test-*`.
  - To run a single test with the VS Code harness, modify `src/test/suite/index.ts` or the test runner to respect `process.env.GREP` and pass a grep to mocha, or temporarily change the test file to `suite.only` / `test.only`.

Test C++ demo
- Demo project: `test_cpp/` (build scripts exist for platforms)
- macOS / Linux: `cd test_cpp && ./build.sh` (supports `clang`, `gcc`, `clean` arguments)
- Windows PowerShell: `cd test_cpp; .\build.ps1`
- CMake: `cmake -B build` and `cmake --build test_cpp/build`

Code Style Guidelines (for agents)
- Base rules: follow the repository's existing patterns (see `eslint.config.mjs`, `tsconfig.json` and current file styles in `src/`). ESLint is the authoritative style enforcer for TypeScript here.

- Formatting
  - Use semicolons (codebase uses semicolons and ESLint warns on `semi`).
  - Prefer single quotes for strings (current code uses single quotes).
  - Keep lines reasonably short (wrap at ~100 columns where it improves readability).
  - No automatic Prettier config in repo — rely on ESLint and editors.

- Imports
  - Order: external modules first (node_modules), then absolute project imports (if any), then relative imports.
  - Use named exports where practical; prefer `export function foo()` / `export const foo` over `export default` unless there is a single obvious default.
  - Import style: `import { X } from './path'` or `import * as vscode from 'vscode'` where appropriate; avoid `require` in TypeScript sources.
  - Use explicit relative paths (`./` or `../`) for local modules — that's the existing convention.

- Types and TypeScript
  - Prefer explicit return types for exported functions and public API surfaces.
  - Avoid `any`; use `unknown` when accepting arbitrary values and narrow with type guards.
  - Use `readonly` for arrays/objects that should not be mutated where it makes intent clearer.
  - Prefer `const` over `let` when rebinding is unnecessary.
  - Keep interfaces and types close to the code that uses them (top of the file or in a `types.ts` helper if shared).

- Naming
  - Files: camelCase (existing files like `matProvider.ts`, `matWebview.ts`).
  - Types / Classes: PascalCase (e.g., `PanelManager`, `SyncManager`).
  - Functions and variables: camelCase.
  - Constants: UPPER_SNAKE if global and immutable; otherwise `camelCase` or `PascalCase` for exported const objects.
  - Event names and command IDs: kebab-case string ids as currently used in `package.json` (e.g., `cv-debugmate.refreshVariables`).

- Error handling and logging
  - Do not throw raw strings. Throw `Error` (or subclass) with a helpful message and context: `throw new Error('Failed to read memory: reason')`.
  - Prefer returning `Result`-style objects for recoverable operations instead of throwing for flow-control.
  - Log important diagnostics via `src/utils/logger.ts` (use the logger utils instead of console.log for extension code). Keep log messages short but informative and include variable values where necessary.
  - For async functions, use `async/await` with `try/catch`. Catch and rethrow only when adding context.

- Defensive coding
  - Validate inputs (check for `null`, `undefined`, `NaN`, `Infinity`) before using values.
  - For binary or memory reads, validate buffer lengths, pointer addresses, and endianness where applicable.
  - Avoid assumptions about debugger backends — use abstraction in `src/utils/debugger.ts` and add backend-specific guards.

- Concurrency & resources
  - Close or dispose of resources (e.g., WebviewPanel disposables) in `dispose()` handlers.
  - Protect shared state with minimal locking/guards; prefer immutable updates and update broadcasts through `SyncManager`.

Repository conventions and ergonomics
- Follow existing code structure: `src/` for TypeScript source, `src/test/` for tests, `test_cpp/` for C++ demo.
- Tests live under `src/test/` and compile to `out/test/` via `npm run compile-tests`.
- Keep changes to one concern per PR. Add tests for any non-trivial logic changes.

Editor and automation
- Use VS Code recommended settings from `.vscode/` for debugging and tasks. Press `F5` to launch extension debug session.
- CI: demo builds are defined in `.github/workflows/demo-build.yml` (Linux/macOS/Windows C++ demo builds).

Cursor / Copilot rules
- No `.cursor/rules/` or `.cursorrules` files were found in the repository; no Cursor rules to include.
- No `.github/copilot-instructions.md` found; no Copilot instructions to include.

Helpful file references
- `package.json` — scripts and devDeps
- `eslint.config.mjs` — lint rules to respect
- `tsconfig.json` — TypeScript compiler config
- `src/utils/logger.ts` — preferred logging helper
- `src/utils/debugger.ts` — abstraction over debugger backends

If you are blocked
- Make a minimal, well-commented change and run `npm run compile` and `npm test` locally.
- If tests or lint fail, fix the smallest number of files possible and run the relevant scripts (`npm run lint`, `npm run check-types`).

Next steps agents often take
1. Run `npm install` then `npm run compile` to confirm build success.
2. Run `npm run lint` and fix warnings that indicate likely bugs (e.g., `no-throw-literal`).
3. Add a focused test in `src/test/` and update `npm run compile-tests` → run the single-test mocha workflow above.

---

End of AGENTS guide.
