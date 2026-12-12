import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sql } from '@/lib/db';
import { hashPassword } from '@/lib/password';

export const dynamic = 'force-dynamic';

const registerSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be at most 20 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password must be at most 128 characters'),
  displayName: z.string().max(50).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = registerSchema.parse(body);

    const cleanUsername = validated.username.trim().toLowerCase();
    const cleanDisplayName = (validated.displayName || validated.username).trim();

    // Check if username already exists
    const existing = (await sql`
      SELECT id, password_hash, display_name FROM users
      WHERE LOWER(username) = ${cleanUsername}
      LIMIT 1
    `) as Array<{ id: string; password_hash: string | null; display_name: string }>;

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Username is already taken' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(validated.password);
    const userId = `user-${crypto.randomUUID()}`;

    await sql`
      INSERT INTO users (id, username, display_name, password_hash)
      VALUES (${userId}, ${cleanUsername}, ${cleanDisplayName}, ${passwordHash})
    `;

    return NextResponse.json(
      { success: true, username: cleanUsername },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Failed to register account' },
      { status: 500 }
    );
  }
}
