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

  /**
   * Resolve an id or unique id prefix to a full id. Throws if nothing matches
   * ("not found") or if more than one todo matches ("ambiguous"). An exact id
   * match always wins, even when that id also prefixes another id.
   */
  resolveId(prefix: string): string {
    // "" is a prefix of every id; without this guard an omitted id would
    // resolve to the sole todo (or throw "ambiguous" once there are several).
    if (prefix === "") throw new Error("Todo id is required");
    if (this.todos.has(prefix)) return prefix;
    const matches = this.all()
      .map((t) => t.id)
      .filter((id) => id.startsWith(prefix));
    if (matches.length === 0) {
      throw new Error(`Todo not found: ${prefix}`);
    }
    if (matches.length > 1) {
      throw new Error(`Ambiguous id prefix: ${prefix}`);
    }
    return matches[0];
  }

  /** Toggle completion state. Throws if the id is unknown. */
  toggle(id: string): Todo {
    const todo = this.requireTodo(id);
    todo.completed = !todo.completed;
    return todo;
  }

  /** Update a todo's title. Throws if the id is unknown or the title is empty. */
  rename(id: string, title: string): Todo {
    const parsed = titleSchema.parse(title);
    const todo = this.requireTodo(id);
    todo.title = parsed;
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

  /** Serializable snapshot of every todo, in insertion order. */
  toJSON(): SerializedTodo[] {
    return this.all().map((t) => ({
      id: t.id,
      title: t.title,
      completed: t.completed,
      createdAt: t.createdAt.toISOString(),
    }));
  }

  /** Rebuild a list from a snapshot produced by {@link toJSON}. */
  static fromJSON(data: unknown): TodoList {
    const rows = serializedTodoSchema.array().parse(data);
    const list = new TodoList();
    for (const row of rows) {
      list.todos.set(row.id, {
        id: row.id,
        title: row.title,
        completed: row.completed,
        createdAt: new Date(row.createdAt),
      });
    }
    return list;
  }

  private requireTodo(id: string): Todo {
    const todo = this.todos.get(id);
    if (!todo) {
      throw new Error(`Todo not found: ${id}`);
    }
    return todo;
  }
}

/** On-disk shape of a todo (dates encoded as ISO strings). */
const serializedTodoSchema = z.object({
  id: z.string(),
  title: z.string(),
  completed: z.boolean(),
  createdAt: z.string(),
});

export type SerializedTodo = z.infer<typeof serializedTodoSchema>;
