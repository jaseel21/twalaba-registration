import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import Registration from '../../../models/Registration';
import { zoneLimits } from '../../../lib/zones';
import ZoneLimit from '../../../models/ZoneLimit';

export async function POST(request) {
  await connectDB();
  try {
    const { fullName, phone, institutionName, institutionPlace, institutionZone, userId } = await request.json();
    
    // Validate zone exists in seed list
    if (!zoneLimits[institutionZone]) {
      return NextResponse.json({ error: 'Invalid institution zone. Please enter a valid zone.' }, { status: 400 });
    }

    // Resolve limit from DB (fallback to seed if missing)
    let effectiveLimit = zoneLimits[institutionZone];
    const limitDoc = await ZoneLimit.findOne({ zone: institutionZone });
    if (limitDoc) effectiveLimit = limitDoc.limit;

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