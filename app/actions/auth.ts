'use server';

import { z } from 'zod';
import { db } from '@/lib/db';
import { users } from '@/lib/schema';
import {
  createSession,
  deleteSession,
  hashPassword,
  verifyPassword,
} from '@/lib/auth';
import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';

const signUpSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function signUp(formData: FormData) {
  const validatedFields = signUpSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { name, email, password } = validatedFields.data;

  // Check if user already exists
  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (existingUser) {
    return {
      errors: {
        email: ['Email already in use'],
      },
    };
  }

  // Hash password and create user
  const passwordHash = await hashPassword(password);

  const [newUser] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash,
    })
    .returning();

  // Create session
  await createSession({
    userId: newUser.id,
    email: newUser.email,
    name: newUser.name,
  });

  redirect('/dashboard');
}

export async function signIn(formData: FormData) {
  const validatedFields = signInSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { email, password } = validatedFields.data;

  // Find user by email
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (!user) {
    return {
      errors: {
        email: ['Invalid email or password'],
      },
    };
  }

  // Verify password
  const isValidPassword = await verifyPassword(password, user.passwordHash);

  if (!isValidPassword) {
    return {
      errors: {
        email: ['Invalid email or password'],
      },
    };
  }

  // Create session
  await createSession({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  redirect('/dashboard');
}

export async function signOut() {
  await deleteSession();
  redirect('/signin');
}
