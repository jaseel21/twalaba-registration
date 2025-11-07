import { NextResponse } from 'next/server';
import connectDB from '../../../../lib/db';
import ZoneLimit from '../../../../models/ZoneLimit';

export async function PUT(request, { params }) {
  await connectDB();
  try {
    const { limit } = await request.json();
    const parsed = Number(limit);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return NextResponse.json({ error: 'Invalid limit. Must be a number greater than or equal to 0.' }, { status: 400 });
    }
    // Decode the zone name from URL
    const zoneName = decodeURIComponent(params.zone);
    const updated = await ZoneLimit.findOneAndUpdate(
      { zone: zoneName },
      { $set: { limit: parsed } },
      { upsert: true, new: true }
    );
    return NextResponse.json({ zone: updated.zone, limit: updated.limit });
  } catch (error) {
    console.error('Error updating zone limit:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}


