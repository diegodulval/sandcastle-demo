# Todo List (TypeScript)

A minimal, well-typed scaffold for a todo list application. The core domain
model is framework-agnostic so it can be driven from a CLI, an HTTP server, or
tests without changes.

## Structure

- `src/todo.ts` — `TodoList` core model (in-memory store, zod-validated input).
- `src/cli.ts` — thin command-line front end over the core model.
- `src/*.test.ts` — tests using Node's built-in test runner.

## Scripts

```bash
npm run typecheck   # tsc --noEmit
npm test            # run the test suite (tsx + node:test)
npm run build       # compile to dist/
npm start -- <cmd>  # run the CLI
```

## CLI usage

```bash
npm start -- add "Buy milk"     # add a todo
npm start -- list               # list all todos
npm start -- toggle <id>        # toggle completion
npm start -- remove <id>        # delete a todo
```

> Note: the CLI store is in-memory, so each invocation runs one command and
> exits. Persistence (file/DB) is a natural next step to build on this scaffold.
