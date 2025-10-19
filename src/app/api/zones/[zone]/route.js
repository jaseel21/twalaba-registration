import { NextResponse } from 'next/server';
import connectDB from '../../../../lib/db';
import ZoneLimit from '../../../../models/ZoneLimit';

export async function PUT(request, { params }) {
  await connectDB();
  try {
    const { limit } = await request.json();
    const parsed = Number(limit);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return NextResponse.json({ error: 'Invalid limit' }, { status: 400 });
    }
    const updated = await ZoneLimit.findOneAndUpdate(
      { zone: params.zone },
      { $set: { limit: parsed } },
      { upsert: true, new: true }
    );
    return NextResponse.json({ zone: updated.zone, limit: updated.limit });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}


