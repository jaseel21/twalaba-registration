import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import Registration from '../../../models/Registration';
import ZoneLimit from '../../../models/ZoneLimit';
import { zoneLimits as seedLimits } from '../../../lib/zones';

export async function GET(request) {
  await connectDB();
  try {
    const { searchParams } = new URL(request.url);
    const zone = searchParams.get('zone');
    if (!zone) {
      return NextResponse.json({ error: 'Zone required' }, { status: 400 });
    }
    
    // Get count from registrations
    const count = await Registration.countDocuments({ institutionZone: zone });
    
    // Get limit from database (with fallback to seed)
    let limit = seedLimits[zone] || 0;
    const limitDoc = await ZoneLimit.findOne({ zone });
    if (limitDoc) {
      limit = limitDoc.limit;
    }
    
    return NextResponse.json({ count, limit, remaining: Math.max(0, limit - count) });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}