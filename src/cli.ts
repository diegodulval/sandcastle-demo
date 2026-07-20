import { pathToFileURL } from "node:url";
import { homedir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { TodoList, type Todo } from "./todo.js";
import { loadList, saveList } from "./store.js";

/**
 * Minimal command-line front end for the todo list.
 *
 * This is intentionally a thin layer over {@link TodoList}: it parses argv,
 * calls into the core model, and prints the result. Each invocation loads the
 * list from disk, runs one command, and persists any change (see {@link main}),
 * so todos survive between runs.
 *
 * Usage:
 *   npm start -- add "Buy milk"
 *   npm start -- list
 */

function formatTodo(todo: Todo): string {
  const mark = todo.completed ? "x" : " ";
  return `[${mark}] ${todo.id.slice(0, 8)}  ${todo.title}`;
}

/** Turn an exception into a single-line, user-readable message. */
function errorMessage(err: unknown): string {
  if (err instanceof z.ZodError) return err.issues[0]?.message ?? "invalid input";
  if (err instanceof Error) return err.message;
  return String(err);
}

export function run(list: TodoList, argv: string[]): string {
  try {
    return dispatch(list, argv);
  } catch (err) {
    // Bad input (empty title, unknown/ambiguous id) is expected in a CLI:
    // report it plainly instead of crashing with a stack trace.
    return `Error: ${errorMessage(err)}`;
  }
}

/** Select todos for the `list` command, validating the optional filter. */
function selectTodos(list: TodoList, filter: string | undefined): Todo[] {
  switch (filter) {
    case undefined:
      return list.all();
    case "active":
      return list.active();
    case "done":
      return list.completed();
    default:
      throw new Error(`Unknown filter: ${filter} (use "active" or "done")`);
  }
}

function dispatch(list: TodoList, argv: string[]): string {
  const [command, ...rest] = argv;

  switch (command) {
    case "add": {
      const title = rest.join(" ");
      const todo = list.add(title);
      return `Added: ${formatTodo(todo)}`;
    }
    case "list":
    case undefined: {
      const filter = rest[0];
      const todos = selectTodos(list, filter);
      if (todos.length === 0) {
        return filter ? `No ${filter} todos.` : "No todos yet.";
      }
      return todos.map(formatTodo).join("\n");
    }
    case "toggle": {
      const todo = list.toggle(list.resolveId(rest[0] ?? ""));
      return `Toggled: ${formatTodo(todo)}`;
    }
    case "rename": {
      const id = list.resolveId(rest[0] ?? "");
      const todo = list.rename(id, rest.slice(1).join(" "));
      return `Renamed: ${formatTodo(todo)}`;
    }
    case "remove": {
      const removed = list.remove(list.resolveId(rest[0] ?? ""));
      return removed ? "Removed." : "Nothing removed.";
    }
    case "clear": {
      const count = list.clearCompleted();
      return `Cleared ${count} completed todo${count === 1 ? "" : "s"}.`;
    }
    default:
      return `Unknown command: ${command}\nCommands: add <title>, list [active|done], toggle <id>, rename <id> <title>, remove <id>, clear`;
  }
}

const MUTATING = new Set(["add", "toggle", "rename", "remove", "clear"]);

/** Default store location, overridable via the TODO_FILE env var. */
export function defaultStorePath(): string {
  return process.env.TODO_FILE ?? join(homedir(), ".todo", "todos.json");
}

/**
 * Stateful entry point: load the list from `path`, run one command, persist
 * any change, and return the output. This is what makes the CLI a usable todo
 * list across separate invocations.
 */
export function main(argv: string[], path = defaultStorePath()): string {
  const list = loadList(path);
  const output = run(list, argv);
  if (MUTATING.has(argv[0] ?? "")) {
    saveList(path, list);
  }
  return output;
}

// Run only when executed directly (not when imported by tests).
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(main(process.argv.slice(2)));
}
