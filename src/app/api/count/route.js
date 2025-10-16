import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import Registration from '../../../models/Registration';

export async function GET(request) {
  await connectDB();
  try {
    const { searchParams } = new URL(request.url);
    const zone = searchParams.get('zone');
    if (!zone) {
      return NextResponse.json({ error: 'Zone required' }, { status: 400 });
    }
    const count = await Registration.countDocuments({ institutionZone: zone });
    return NextResponse.json({ count });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}