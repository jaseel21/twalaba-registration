import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import Registration from '../../../models/Registration';

export async function GET() {
  await connectDB();
  try {
    const registrations = await Registration.find().populate('createdBy', 'username phone').sort({ createdAt: -1 });
    return NextResponse.json(registrations);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}