import { NextResponse } from 'next/server';
import { PrismaClient } from '../../generated/prisma';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const doctors = await prisma.doctor.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        specialty: true,
        experience: true,
        phone: true,
        location: true,
        address: true,
        consultationFee: true,
        rating: true,
        totalReviews: true,
        isAvailable: true,
      },
      orderBy: { rating: 'desc' },
    });
    return NextResponse.json(doctors);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// (Optional) POST for admin to add a doctor
export async function POST(req) {
  try {
    const body = await req.json();
    // Add validation and authentication for admin here
    const doctor = await prisma.doctor.create({ data: body });
    return NextResponse.json(doctor);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 