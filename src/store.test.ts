import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TodoList } from "./todo.js";
import { loadList, saveList } from "./store.js";

function tempFile(): { path: string; cleanup: () => void } {
  const dir = mkdtempSync(join(tmpdir(), "todo-store-"));
  return {
    path: join(dir, "todos.json"),
    cleanup: () => rmSync(dir, { recursive: true, force: true }),
  };
}

test("loadList() returns an empty list when the file is missing", () => {
  const { path, cleanup } = tempFile();
  try {
    const list = loadList(path);
    assert.equal(list.all().length, 0);
  } finally {
    cleanup();
  }
});

test("saveList() then loadList() round-trips todos", () => {
  const { path, cleanup } = tempFile();
  try {
    const list = new TodoList();
    const a = list.add("Buy milk");
    list.add("Walk dog");
    list.toggle(a.id);
    saveList(path, list);

    assert.ok(existsSync(path));

    const reloaded = loadList(path);
    assert.deepEqual(
      reloaded.all().map((t) => t.title),
      ["Buy milk", "Walk dog"],
    );
    const first = reloaded.get(a.id);
    assert.ok(first);
    assert.equal(first.completed, true);
    assert.ok(first.createdAt instanceof Date);
  } finally {
    cleanup();
  }
});
