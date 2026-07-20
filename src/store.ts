import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { TodoList } from "./todo.js";

/**
 * Tiny JSON file persistence for a {@link TodoList}. This is what makes the
 * CLI stateful across invocations: load on start, mutate, save on exit.
 */

/** Load a list from `path`, returning an empty list if the file is absent. */
export function loadList(path: string): TodoList {
  let raw: string;
  try {
    raw = readFileSync(path, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return new TodoList();
    }
    throw err;
  }
  return TodoList.fromJSON(JSON.parse(raw));
}

/** Persist a list to `path` as pretty-printed JSON, creating parent dirs. */
export function saveList(path: string, list: TodoList): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(list.toJSON(), null, 2) + "\n", "utf8");
}
