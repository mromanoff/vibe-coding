'use server';

import { z } from 'zod';
import { db } from '@/lib/db';
import { todos, todoTags } from '@/lib/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq, and, desc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

const todoSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  dueDate: z.string().optional(),
});

export async function createTodo(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const validatedFields = todoSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description') || undefined,
    dueDate: formData.get('dueDate') || undefined,
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { title, description, dueDate } = validatedFields.data;

  const [newTodo] = await db
    .insert(todos)
    .values({
      userId: user.id,
      title,
      description: description || null,
      dueDate: dueDate ? new Date(dueDate) : null,
    })
    .returning();

  // Handle tag associations
  const tagIds = formData.getAll('tagIds').map((id) => Number(id));
  if (tagIds.length > 0) {
    await db.insert(todoTags).values(
      tagIds.map((tagId) => ({
        todoId: newTodo.id,
        tagId,
      }))
    );
  }

  revalidatePath('/dashboard');
  return { success: true, todo: newTodo };
}

export async function getTodos(tagId?: number) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  if (tagId) {
    // Get todos filtered by tag
    const todosWithTag = await db.query.todoTags.findMany({
      where: eq(todoTags.tagId, tagId),
      with: {
        todo: {
          where: eq(todos.userId, user.id),
          with: {
            todoTags: {
              with: {
                tag: true,
              },
            },
          },
        },
      },
      orderBy: [desc(todoTags.createdAt)],
    });

    return todosWithTag.map((tt) => tt.todo);
  }

  // Get all todos for user
  return db.query.todos.findMany({
    where: eq(todos.userId, user.id),
    with: {
      todoTags: {
        with: {
          tag: true,
        },
      },
    },
    orderBy: [desc(todos.createdAt)],
  });
}

export async function updateTodo(todoId: number, formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  const todo = await db.query.todos.findFirst({
    where: and(eq(todos.id, todoId), eq(todos.userId, user.id)),
  });

  if (!todo) {
    throw new Error('Todo not found');
  }

  const validatedFields = todoSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description') || undefined,
    dueDate: formData.get('dueDate') || undefined,
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { title, description, dueDate } = validatedFields.data;

  const [updatedTodo] = await db
    .update(todos)
    .set({
      title,
      description: description || null,
      dueDate: dueDate ? new Date(dueDate) : null,
    })
    .where(eq(todos.id, todoId))
    .returning();

  // Update tag associations
  await db.delete(todoTags).where(eq(todoTags.todoId, todoId));

  const tagIds = formData.getAll('tagIds').map((id) => Number(id));
  if (tagIds.length > 0) {
    await db.insert(todoTags).values(
      tagIds.map((tagId) => ({
        todoId,
        tagId,
      }))
    );
  }

  revalidatePath('/dashboard');
  return { success: true, todo: updatedTodo };
}

export async function toggleTodoComplete(todoId: number) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  const todo = await db.query.todos.findFirst({
    where: and(eq(todos.id, todoId), eq(todos.userId, user.id)),
  });

  if (!todo) {
    throw new Error('Todo not found');
  }

  const [updatedTodo] = await db
    .update(todos)
    .set({
      completed: !todo.completed,
    })
    .where(eq(todos.id, todoId))
    .returning();

  revalidatePath('/dashboard');
  return { success: true, todo: updatedTodo };
}

export async function deleteTodo(todoId: number) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  const todo = await db.query.todos.findFirst({
    where: and(eq(todos.id, todoId), eq(todos.userId, user.id)),
  });

  if (!todo) {
    throw new Error('Todo not found');
  }

  await db.delete(todos).where(eq(todos.id, todoId));

  revalidatePath('/dashboard');
  return { success: true };
}
