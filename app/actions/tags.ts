'use server';

import { z } from 'zod';
import { db } from '@/lib/db';
import { tags } from '@/lib/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

const tagSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name is too long'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format'),
});

export async function createTag(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  const validatedFields = tagSchema.safeParse({
    name: formData.get('name'),
    color: formData.get('color') || '#3b82f6',
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { name, color } = validatedFields.data;

  const [newTag] = await db
    .insert(tags)
    .values({
      userId: user.id,
      name,
      color,
    })
    .returning();

  revalidatePath('/dashboard');
  return { success: true, tag: newTag };
}

export async function getTags() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  return db.query.tags.findMany({
    where: eq(tags.userId, user.id),
  });
}

export async function updateTag(tagId: number, formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  const tag = await db.query.tags.findFirst({
    where: and(eq(tags.id, tagId), eq(tags.userId, user.id)),
  });

  if (!tag) {
    throw new Error('Tag not found');
  }

  const validatedFields = tagSchema.safeParse({
    name: formData.get('name'),
    color: formData.get('color'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { name, color } = validatedFields.data;

  const [updatedTag] = await db
    .update(tags)
    .set({
      name,
      color,
    })
    .where(eq(tags.id, tagId))
    .returning();

  revalidatePath('/dashboard');
  return { success: true, tag: updatedTag };
}

export async function deleteTag(tagId: number) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Verify ownership
  const tag = await db.query.tags.findFirst({
    where: and(eq(tags.id, tagId), eq(tags.userId, user.id)),
  });

  if (!tag) {
    throw new Error('Tag not found');
  }

  await db.delete(tags).where(eq(tags.id, tagId));

  revalidatePath('/dashboard');
  return { success: true };
}
