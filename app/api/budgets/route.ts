import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  const year = searchParams.get("year");

  const where: Record<string, unknown> = {};
  if (month) where.month = parseInt(month);
  if (year) where.year = parseInt(year);

  const budgets = await prisma.budget.findMany({ where });
  return NextResponse.json(budgets);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const budget = await prisma.budget.upsert({
    where: {
      category_month_year: {
        category: body.category,
        month: parseInt(body.month),
        year: parseInt(body.year),
      },
    },
    update: { amount: parseFloat(body.amount) },
    create: {
      category: body.category,
      amount: parseFloat(body.amount),
      month: parseInt(body.month),
      year: parseInt(body.year),
    },
  });
  return NextResponse.json(budget, { status: 201 });
}
