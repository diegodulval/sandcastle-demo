import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TodoList } from "./todo.js";
import { run, main } from "./cli.js";

test("run() add prints the created todo", () => {
  const list = new TodoList();
  const out = run(list, ["add", "Buy", "milk"]);
  assert.match(out, /Added: \[ \] .+ {2}Buy milk/);
  assert.equal(list.all().length, 1);
});

test("run() list reports an empty list", () => {
  const list = new TodoList();
  assert.equal(run(list, ["list"]), "No todos yet.");
});

test("run() with no command defaults to list", () => {
  const list = new TodoList();
  list.add("Only item");
  assert.match(run(list, []), /Only item/);
});

test("run() toggle marks a todo as done", () => {
  const list = new TodoList();
  const todo = list.add("Task");
  assert.match(run(list, ["toggle", todo.id]), /Toggled: \[x\]/);
});

test("run() toggle accepts a short id prefix", () => {
  const list = new TodoList();
  const todo = list.add("Task");
  assert.match(run(list, ["toggle", todo.id.slice(0, 8)]), /Toggled: \[x\]/);
});

test("run() reports unknown commands", () => {
  const list = new TodoList();
  assert.match(run(list, ["frobnicate"]), /Unknown command/);
});

test("run() reports a friendly error for an empty title instead of throwing", () => {
  const list = new TodoList();
  assert.match(run(list, ["add", "   "]), /Error:.*title/i);
  assert.equal(list.all().length, 0);
});

test("run() reports a friendly error for an unresolvable id", () => {
  const list = new TodoList();
  assert.match(run(list, ["toggle", "nope"]), /Error:.*not found/i);
  assert.match(run(list, ["remove", "nope"]), /Error:.*not found/i);
});

test("run() reports an error for a missing id instead of acting on the sole todo", () => {
  const list = new TodoList();
  const todo = list.add("Only one");
  assert.match(run(list, ["toggle"]), /Error:.*id is required/i);
  assert.equal(list.get(todo.id)?.completed, false);
});

test("run() rename changes a todo's title via a short id prefix", () => {
  const list = new TodoList();
  const todo = list.add("Original");

  const out = run(list, ["rename", todo.id.slice(0, 8), "Updated", "title"]);
  assert.match(out, /Renamed: \[ \] .+ {2}Updated title/);
  assert.equal(list.get(todo.id)?.title, "Updated title");
});

test("run() clear removes completed todos and reports the count", () => {
  const list = new TodoList();
  const done = list.add("Done");
  list.add("Pending");
  list.toggle(done.id);

  assert.match(run(list, ["clear"]), /Cleared 1/);
  assert.deepEqual(
    list.all().map((t) => t.title),
    ["Pending"],
  );
});

test("run() list filters by active and done status", () => {
  const list = new TodoList();
  const done = list.add("Done task");
  list.add("Active task");
  list.toggle(done.id);

  const active = run(list, ["list", "active"]);
  assert.match(active, /Active task/);
  assert.doesNotMatch(active, /Done task/);

  const doneOut = run(list, ["list", "done"]);
  assert.match(doneOut, /Done task/);
  assert.doesNotMatch(doneOut, /Active task/);
});

test("run() list active reports when nothing matches the filter", () => {
  const list = new TodoList();
  list.add("Still pending");
  assert.equal(run(list, ["list", "done"]), "No done todos.");
});

test("run() list rejects an unknown filter", () => {
  const list = new TodoList();
  assert.match(run(list, ["list", "bogus"]), /Error:.*filter/i);
});

test("main() persists todos across invocations", () => {
  const dir = mkdtempSync(join(tmpdir(), "todo-cli-"));
  const path = join(dir, "todos.json");
  try {
    main(["add", "Buy milk"], path);
    const out = main(["list"], path);
    assert.match(out, /Buy milk/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
