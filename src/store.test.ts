import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync, readdirSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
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

test("saveList() writes atomically, leaving no temp files behind", () => {
  const { path, cleanup } = tempFile();
  try {
    const list = new TodoList();
    list.add("Keep me");
    saveList(path, list);

    // The atomic write goes through a temp file that must be renamed away;
    // a leftover temp file would signal a non-atomic (or aborted) write.
    assert.deepEqual(readdirSync(dirname(path)), ["todos.json"]);
  } finally {
    cleanup();
  }
});

test("saveList() replaces the file via rename, tolerating a read-only target", () => {
  const { path, cleanup } = tempFile();
  try {
    const first = new TodoList();
    first.add("Original");
    saveList(path, first);

    // A rename-based atomic write only needs a writable directory, so it can
    // still replace a file that is itself read-only; a direct write would
    // fail with EACCES.
    chmodSync(path, 0o444);

    const second = new TodoList();
    second.add("Replacement");
    saveList(path, second);

    assert.deepEqual(
      loadList(path).all().map((t) => t.title),
      ["Replacement"],
    );
  } finally {
    cleanup();
  }
});
