import { NextResponse } from 'next/server';
import { PrismaClient } from '../../generated/prisma';

const prisma = new PrismaClient();

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get('doctorId');
    if (!doctorId) {
      return NextResponse.json({ error: 'Missing doctorId' }, { status: 400 });
    }
    const reviews = await prisma.review.findMany({
      where: { doctorId },
      include: {
        user: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(reviews);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, doctorId, rating, comment } = body;
    if (!userId || !doctorId || !rating) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    const review = await prisma.review.create({
      data: {
        userId,
        doctorId,
        rating,
        comment,
      },
    });
    return NextResponse.json(review);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 