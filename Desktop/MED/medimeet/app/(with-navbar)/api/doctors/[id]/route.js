import { NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  try {
    const { id } = params;
    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        reviews: true,
        schedules: true,
      },
    });
    if (!doctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }
    return NextResponse.json(doctor);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 