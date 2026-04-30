import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const transaction = await prisma.transaction.update({
    where: { id },
    data: {
      ...(body.date && { date: new Date(body.date) }),
      ...(body.amount !== undefined && { amount: parseFloat(body.amount) }),
      ...(body.type && { type: body.type }),
      ...(body.category && { category: body.category }),
      ...(body.description !== undefined && { description: body.description }),
    },
  });
  return NextResponse.json(transaction);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.transaction.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
