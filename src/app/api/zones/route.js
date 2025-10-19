import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import Registration from '../../../models/Registration';
import ZoneLimit from '../../../models/ZoneLimit';
import { zoneLimits as seedLimits } from '../../../lib/zones';

export async function GET() {
  await connectDB();
  try {
    // Ensure limits exist (seed once for any missing zones)
    const zones = Object.keys(seedLimits);
    const existing = await ZoneLimit.find({ zone: { $in: zones } }).lean();
    const existingMap = new Map(existing.map((z) => [z.zone, z.limit]));
    const toInsert = zones
      .filter((z) => !existingMap.has(z))
      .map((z) => ({ zone: z, limit: seedLimits[z] }));
    if (toInsert.length) {
      await ZoneLimit.insertMany(toInsert);
    }

    const limits = await ZoneLimit.find({}).lean();
    const counts = await Registration.aggregate([
      { $group: { _id: '$institutionZone', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id, c.count]));

    const data = limits
      .map((l) => ({
        zone: l.zone,
        limit: l.limit,
        count: countMap.get(l.zone) || 0,
        remaining: Math.max(0, l.limit - (countMap.get(l.zone) || 0)),
      }))
      .sort((a, b) => a.zone.localeCompare(b.zone));

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}


