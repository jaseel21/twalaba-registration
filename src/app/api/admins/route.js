import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import User from '../../../models/User';

export async function POST(request) {
  await connectDB();
  try {
    const { username, phone, password } = await request.json();

    // Validation: Admin username should be unique, but allow multiple admins if needed
    const existingUser = await User.findOne({ $or: [{ username }, { phone }] });
    if (existingUser) {
      return NextResponse.json({ error: 'Username or phone already exists' }, { status: 400 });
    }

    const newAdmin = new User({
      username: username || 'ADMIN', // Default to 'ADMIN' if not provided
      phone,
      password,
      role: 'admin',
    });
    await newAdmin.save();

    return NextResponse.json({ 
      message: 'Admin created successfully',
      user: { id: newAdmin._id, username: newAdmin.username, phone: newAdmin.phone }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}