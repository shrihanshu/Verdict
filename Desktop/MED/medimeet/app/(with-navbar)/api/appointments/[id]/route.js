import { NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';

const prisma = new PrismaClient();

export async function PATCH(req, { params }) {
  try {
    const { id } = params;
    const body = await req.json();
    const appointment = await prisma.appointment.update({
      where: { id },
      data: body,
    });
    return NextResponse.json(appointment);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = params;
    await prisma.appointment.delete({ where: { id } });
    return NextResponse.json({ message: 'Appointment cancelled' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 