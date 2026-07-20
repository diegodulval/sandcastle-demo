# Todo List (TypeScript)

A minimal, well-typed scaffold for a todo list application. The core domain
model is framework-agnostic so it can be driven from a CLI, an HTTP server, or
tests without changes.

## Structure

- `src/todo.ts` — `TodoList` core model (in-memory store, zod-validated input,
  JSON serialization).
- `src/store.ts` — JSON file persistence for the core model.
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
npm start -- list active        # list only unfinished todos
npm start -- list done          # list only completed todos
npm start -- toggle <id>        # toggle completion
npm start -- rename <id> "..."  # change a todo's title
npm start -- remove <id>        # delete a todo
npm start -- clear              # remove all completed todos
```

`<id>` may be the full id or any unique prefix of it — so the short id shown by
`list` is enough (a missing, unknown, or ambiguous id is reported as an error).

Invalid input (an empty title, an unknown or ambiguous id) is reported as a
single-line `Error: ...` message rather than crashing with a stack trace.

Todos persist between invocations in a JSON file. By default this is
`~/.todo/todos.json`; override the location with the `TODO_FILE` environment
variable:

```bash
TODO_FILE=./todos.json npm start -- add "Buy milk"
TODO_FILE=./todos.json npm start -- list
```

Saves are atomic: the new contents are written to a temporary file and renamed
into place, so an interrupted write never truncates or corrupts the store.
