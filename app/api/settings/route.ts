import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';

const UpdateSettingsSchema = z.object({
  baseCurrency: z.string().optional(),
  locale: z.string().optional(),
  firstDayOfWeek: z.number().min(0).max(6).optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
});

export async function GET() {
  let settings = await prisma.userSettings.findFirst();
  if (!settings) {
    settings = await prisma.userSettings.create({
      data: {
        baseCurrency: 'EUR',
        locale: 'es',
        firstDayOfWeek: 1,
        theme: 'system',
      },
    });
  }
  return NextResponse.json(settings);
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const data = UpdateSettingsSchema.parse(body);

    let settings = await prisma.userSettings.findFirst();
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: {
          baseCurrency: data.baseCurrency || 'EUR',
          locale: data.locale || 'es',
          firstDayOfWeek: data.firstDayOfWeek ?? 1,
          theme: data.theme || 'system',
        },
      });
    } else {
      settings = await prisma.userSettings.update({
        where: { id: settings.id },
        data,
      });
    }
    return NextResponse.json(settings);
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
