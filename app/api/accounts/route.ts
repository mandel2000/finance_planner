import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';

const CreateAccountSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['cash', 'bank', 'credit_card', 'investment', 'wallet', 'mortgage']),
  currency: z.string().default('EUR'),
  initialBalance: z.number().default(0),
  currentBalance: z.number().default(0),
  includeInNetWorth: z.boolean().default(true),
  includeInBudget: z.boolean().default(true),
});

export async function GET() {
  const accounts = await prisma.account.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(accounts);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = CreateAccountSchema.parse(body);

    const account = await prisma.account.create({ data });
    return NextResponse.json(account, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
