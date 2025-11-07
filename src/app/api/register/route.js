import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import Registration from '../../../models/Registration';
import { zoneLimits } from '../../../lib/zones';
import ZoneLimit from '../../../models/ZoneLimit';

export async function POST(request) {
  await connectDB();
  try {
    const { fullName, phone, institutionName, institutionPlace, institutionZone, userId } = await request.json();
    
    // Resolve limit from DB first (fallback to seed if missing)
    let effectiveLimit = null;
    const limitDoc = await ZoneLimit.findOne({ zone: institutionZone });
    if (limitDoc) {
      effectiveLimit = limitDoc.limit;
    } else if (zoneLimits[institutionZone]) {
      // Fallback to seed if not in DB
      effectiveLimit = zoneLimits[institutionZone];
    } else {
      return NextResponse.json({ error: 'Invalid institution zone. Please enter a valid zone.' }, { status: 400 });
    }

    // Check limit
    const count = await Registration.countDocuments({ institutionZone });
    if (count >= effectiveLimit) {
      return NextResponse.json({ error: `Limit reached for ${institutionZone}` }, { status: 400 });
    }

    const registration = new Registration({
      fullName, phone, institutionName, institutionPlace, institutionZone, createdBy: userId
    });
    await registration.save();

    return NextResponse.json({ message: 'Registration successful' });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}