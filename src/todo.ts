import { randomUUID } from "node:crypto";
import { z } from "zod";

/** A single todo item. */
export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
}

/** Validation schema for a todo title: non-empty after trimming. */
const titleSchema = z
  .string()
  .trim()
  .min(1, "title must not be empty");

/**
 * In-memory todo list. This is the core domain model of the app —
 * framework/UI-agnostic so it can be driven by a CLI, HTTP server, or tests.
 */
export class TodoList {
  private readonly todos = new Map<string, Todo>();

  /** Add a new todo. Throws if the title is empty. */
  add(title: string): Todo {
    const parsed = titleSchema.parse(title);
    const todo: Todo = {
      id: randomUUID(),
      title: parsed,
      completed: false,
      createdAt: new Date(),
    };
    this.todos.set(todo.id, todo);
    return todo;
  }

  /** Return a single todo, or undefined if it does not exist. */
  get(id: string): Todo | undefined {
    return this.todos.get(id);
  }

  /** Toggle completion state. Throws if the id is unknown. */
  toggle(id: string): Todo {
    const todo = this.requireTodo(id);
    todo.completed = !todo.completed;
    return todo;
  }

  /** Remove a todo. Returns true if a todo was removed. */
  remove(id: string): boolean {
    return this.todos.delete(id);
  }

  /** All todos, in insertion order. */
  all(): Todo[] {
    return [...this.todos.values()];
  }

  /** Todos that are not yet completed. */
  active(): Todo[] {
    return this.all().filter((t) => !t.completed);
  }

  /** Todos that are completed. */
  completed(): Todo[] {
    return this.all().filter((t) => t.completed);
  }

  /** Remove all completed todos and return how many were removed. */
  clearCompleted(): number {
    const done = this.completed();
    for (const todo of done) {
      this.todos.delete(todo.id);
    }
    return done.length;
  }

  private requireTodo(id: string): Todo {
    const todo = this.todos.get(id);
    if (!todo) {
      throw new Error(`Todo not found: ${id}`);
    }
    return todo;
  }
}
