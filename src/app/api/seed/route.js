import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import User from '../../../models/User';

export async function GET() {
  await connectDB();
  // const demoUser = new User({
  //   username: 'MALAPPURAM WEST',
  //   phone: '9744819658',
  //   password: 'MLPW300',
  //   role: 'user',
  // });
  // await demoUser.save();

//   Hardcoded admin user
  const adminUser = new User({
    username: 'ADMIN',
    phone: '9961633885',
    password: 'admin',
    role: 'admin',
  });
  await adminUser.save();

  return NextResponse.json({ message: 'Demo data seeded' });
}