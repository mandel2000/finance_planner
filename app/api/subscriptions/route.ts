import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const subscriptions = await prisma.subscription.findMany({
    orderBy: { nextDueDate: "asc" },
  });
  return NextResponse.json(subscriptions);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const subscription = await prisma.subscription.create({
    data: {
      name: body.name,
      amount: parseFloat(body.amount),
      frequency: body.frequency,
      nextDueDate: new Date(body.nextDueDate),
      category: body.category,
      active: body.active ?? true,
    },
  });
  return NextResponse.json(subscription, { status: 201 });
}
