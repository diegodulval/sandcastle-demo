import { readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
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

/**
 * Persist a list to `path` as pretty-printed JSON, creating parent dirs.
 *
 * The write is atomic: the JSON is written to a temporary sibling file which
 * is then renamed onto `path`. A reader therefore never observes a truncated
 * file, and a crash mid-write leaves the previous store intact. The unique
 * temp name keeps concurrent writers from clobbering each other's temp file.
 */
export function saveList(path: string, list: TodoList): void {
  const dir = dirname(path);
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, `.${randomUUID()}.tmp`);
  writeFileSync(tmp, JSON.stringify(list.toJSON(), null, 2) + "\n", "utf8");
  renameSync(tmp, path);
}
