import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import User from '../../../models/User';

export async function POST(request) {
  await connectDB();
  try {
    const { phone, password } = await request.json();
    const user = await User.findOne({ phone });
    if (!user || user.role !== 'admin' || !(await user.comparePassword(password))) {
      return NextResponse.json({ error: 'Admin access only. Invalid credentials.' }, { status: 401 });
    }
    return NextResponse.json({ 
      user: { id: user._id, username: user.username, phone: user.phone, role: user.role },
      isAdmin: true // Always true here
    });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}