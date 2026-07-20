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
