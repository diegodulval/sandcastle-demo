import { test } from "node:test";
import assert from "node:assert/strict";
import { TodoList } from "./todo.js";
import { run } from "./cli.js";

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

test("run() reports unknown commands", () => {
  const list = new TodoList();
  assert.match(run(list, ["frobnicate"]), /Unknown command/);
});
