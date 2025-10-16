import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import Registration from '../../../models/Registration';
import { zoneLimits } from '../../../lib/zones';

export async function POST(request) {
  await connectDB();
  try {
    const { fullName, phone, institutionName, institutionPlace, institutionZone, userId } = await request.json();
    
    // New: Validate zone exists in limits
    if (!zoneLimits[institutionZone]) {
      return NextResponse.json({ error: 'Invalid institution zone. Please enter a valid zone.' }, { status: 400 });
    }
    
    // Check limit
    const count = await Registration.countDocuments({ institutionZone });
    if (count >= zoneLimits[institutionZone]) {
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