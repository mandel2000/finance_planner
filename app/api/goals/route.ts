import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const goals = await prisma.goal.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(goals);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const goal = await prisma.goal.create({
    data: {
      name: body.name,
      targetAmount: parseFloat(body.targetAmount),
      currentAmount: parseFloat(body.currentAmount ?? 0),
      deadline: body.deadline ? new Date(body.deadline) : null,
      description: body.description ?? null,
    },
  });
  return NextResponse.json(goal, { status: 201 });
}
