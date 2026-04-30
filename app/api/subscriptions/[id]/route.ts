import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const subscription = await prisma.subscription.update({
    where: { id },
    data: {
      ...(body.name && { name: body.name }),
      ...(body.amount !== undefined && { amount: parseFloat(body.amount) }),
      ...(body.frequency && { frequency: body.frequency }),
      ...(body.nextDueDate && { nextDueDate: new Date(body.nextDueDate) }),
      ...(body.category && { category: body.category }),
      ...(body.active !== undefined && { active: body.active }),
    },
  });
  return NextResponse.json(subscription);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.subscription.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
