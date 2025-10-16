import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import User from '../../../models/User';
import { zoneLimits } from '../../../lib/zones'; // Reuse your zones for validation

export async function POST(request) {
  await connectDB();
  try {
    const { username, phone, password } = await request.json();

    // Validation: Username must be a valid zone
    if (!zoneLimits[username]) {
      return NextResponse.json({ error: 'Invalid zone name' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ username }, { phone }] });
    if (existingUser) {
      return NextResponse.json({ error: 'Username or phone already exists' }, { status: 400 });
    }

    const newUser = new User({
      username,
      phone,
      password,
      role: 'user', // Default for zones
    });
    await newUser.save();

    return NextResponse.json({ 
      message: 'User created successfully',
      user: { id: newUser._id, username: newUser.username, phone: newUser.phone }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}