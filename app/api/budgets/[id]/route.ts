import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const updated = await prisma.budget.update({
    where: { id },
    data: {
      amount: body.amount,
      alertThresholdPercent: body.alertThresholdPercent,
      currency: body.currency,
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.budget.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
