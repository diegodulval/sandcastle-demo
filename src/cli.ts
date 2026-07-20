import { pathToFileURL } from "node:url";
import { TodoList, type Todo } from "./todo.js";

/**
 * Minimal command-line front end for the todo list.
 *
 * This is intentionally a thin layer over {@link TodoList}: it parses argv,
 * calls into the core model, and prints the result. Since the store is
 * in-memory, a single invocation runs one command and exits — enough of a
 * scaffold to grow into a persistent CLI, HTTP API, or UI later.
 *
 * Usage:
 *   npm start -- add "Buy milk"
 *   npm start -- list
 */

function formatTodo(todo: Todo): string {
  const mark = todo.completed ? "x" : " ";
  return `[${mark}] ${todo.id.slice(0, 8)}  ${todo.title}`;
}

export function run(list: TodoList, argv: string[]): string {
  const [command, ...rest] = argv;

  switch (command) {
    case "add": {
      const title = rest.join(" ");
      const todo = list.add(title);
      return `Added: ${formatTodo(todo)}`;
    }
    case "list":
    case undefined: {
      const todos = list.all();
      if (todos.length === 0) return "No todos yet.";
      return todos.map(formatTodo).join("\n");
    }
    case "toggle": {
      const todo = list.toggle(rest[0] ?? "");
      return `Toggled: ${formatTodo(todo)}`;
    }
    case "remove": {
      const removed = list.remove(rest[0] ?? "");
      return removed ? "Removed." : "Nothing removed.";
    }
    default:
      return `Unknown command: ${command}\nCommands: add <title>, list, toggle <id>, remove <id>`;
  }
}

// Run only when executed directly (not when imported by tests).
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const list = new TodoList();
  console.log(run(list, process.argv.slice(2)));
}
