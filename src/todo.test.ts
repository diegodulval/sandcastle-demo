import { test } from "node:test";
import assert from "node:assert/strict";
import { TodoList } from "./todo.js";

test("add() creates an active todo and returns it", () => {
  const list = new TodoList();
  const todo = list.add("Buy milk");

  assert.equal(todo.title, "Buy milk");
  assert.equal(todo.completed, false);
  assert.ok(todo.id);
  assert.equal(list.all().length, 1);
});

test("add() trims the title and rejects empty titles", () => {
  const list = new TodoList();
  const todo = list.add("  Walk dog  ");
  assert.equal(todo.title, "Walk dog");

  assert.throws(() => list.add("   "), /title/i);
});

test("toggle() flips completion state", () => {
  const list = new TodoList();
  const todo = list.add("Write code");

  assert.equal(list.toggle(todo.id).completed, true);
  assert.equal(list.toggle(todo.id).completed, false);
});

test("toggle() throws for an unknown id", () => {
  const list = new TodoList();
  assert.throws(() => list.toggle("missing"), /not found/i);
});

test("remove() deletes a todo and reports success", () => {
  const list = new TodoList();
  const todo = list.add("Delete me");

  assert.equal(list.remove(todo.id), true);
  assert.equal(list.remove(todo.id), false);
  assert.equal(list.all().length, 0);
});

test("active() and completed() partition the list", () => {
  const list = new TodoList();
  const a = list.add("A");
  list.add("B");
  list.toggle(a.id);

  assert.deepEqual(
    list.active().map((t) => t.title),
    ["B"],
  );
  assert.deepEqual(
    list.completed().map((t) => t.title),
    ["A"],
  );
});

test("resolveId() resolves a unique id prefix to the full id", () => {
  const list = new TodoList();
  const todo = list.add("Find me");

  assert.equal(list.resolveId(todo.id.slice(0, 8)), todo.id);
  assert.equal(list.resolveId(todo.id), todo.id);
});

test("resolveId() throws for an unknown prefix", () => {
  const list = new TodoList();
  list.add("A");
  assert.throws(() => list.resolveId("zzzzzzzz"), /not found/i);
});

test("resolveId() throws when a prefix is ambiguous", () => {
  // Craft two ids sharing a prefix by loading a snapshot directly.
  const seeded = TodoList.fromJSON([
    { id: "abc111", title: "One", completed: false, createdAt: "2020-01-01T00:00:00.000Z" },
    { id: "abc222", title: "Two", completed: false, createdAt: "2020-01-01T00:00:00.000Z" },
  ]);
  assert.throws(() => seeded.resolveId("abc"), /ambiguous/i);
  // An exact match is never ambiguous, even when it prefixes another id.
  assert.equal(seeded.resolveId("abc111"), "abc111");
});

test("resolveId() rejects an empty prefix instead of matching every todo", () => {
  const list = new TodoList();
  list.add("Sole todo");
  // "" is a prefix of every id, so an unguarded startsWith would resolve it
  // to the only todo. An omitted id must be an error, not a lucky match.
  assert.throws(() => list.resolveId(""), /id is required/i);
});

test("rename() updates the title, trims it, and rejects empty titles", () => {
  const list = new TodoList();
  const todo = list.add("Old title");

  const renamed = list.rename(todo.id, "  New title  ");
  assert.equal(renamed.title, "New title");
  assert.equal(list.get(todo.id)?.title, "New title");

  assert.throws(() => list.rename(todo.id, "   "), /title/i);
  assert.throws(() => list.rename("missing", "X"), /not found/i);
});

test("clearCompleted() removes only completed todos and returns the count", () => {
  const list = new TodoList();
  const a = list.add("A");
  list.add("B");
  list.toggle(a.id);

  assert.equal(list.clearCompleted(), 1);
  assert.deepEqual(
    list.all().map((t) => t.title),
    ["B"],
  );
});
