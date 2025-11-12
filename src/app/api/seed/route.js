import { NextResponse } from 'next/server';
import connectDB from '../../../lib/db';
import User from '../../../models/User';

export async function GET() {
  await connectDB();

  const usersToSeed = [
    {
      username: 'ALAPPUZHA',
      phone: '9747142093',
      password: 'ALPZ005',
      role: 'user',
    },
    // {
    //   username: 'PATHANAMTHITTA',
    //   phone: '9902944210',
    //   password: 'PTHMTA005',
    //   role: 'user',
    // },
    // {
    //   username: 'KOTTAYAM',
    //   phone: '9902944211',
    //   password: 'KTYM005',
    //   role: 'user',
    // },
    // {
    //   username: 'KOLLAM',
    //   phone: '9902944212',
    //   password: 'KOLM005',
    //   role: 'user',
    // },
    // {
    //   username: 'CHIKMAGALUR',
    //   phone: '9902944213',
    //   password: 'CHIKLUR005',
    //   role: 'user',
    // },
    //    {
    //   username: 'DK EAST',
    //   phone: '9148753965',
    //   password: 'DKEAST005',
    //   role: 'user',
    // },
    // {
    //   username: 'MALAPPURAM WEST',
    //   phone: '9744819658',
    //   password: 'MLPW300',
    //   role: 'user',
    // },
    // {
    //   username: 'KOZHIKODE',
    //   phone: '9847566237',
    //   password: 'KZD250',
    //   role: 'user',
    // },
    // {
    //   username: 'KASARAGOD',
    //   phone: '9188129126',
    //   password: 'KSGD150',
    //   role: 'user',
    // },
    // {
    //   username: 'KANNUR',
    //   phone: '7591918293',
    //   password: 'KNR150',
    //   role: 'user',
    // },
    // {
    //   username: 'PALAKKAD',
    //   phone: '8590828984',
    //   password: 'PLKD130',
    //   role: 'user',
    // },
    // {
    //   username: 'WAYANAD',
    //   phone: '8547181661',
    //   password: 'PLKD130',
    //   role: 'user',
    // },
    // {
    //   username: 'THRISSUR',
    //   phone: '9188157830',
    //   password: 'THR050',
    //   role: 'user',
    // },
    // {
    //   username: 'LAKSHADWEEP',
    //   phone: '8547481728',
    //   password: 'LSDP020',
    //   role: 'user',
    // },
    // {
    //   username: 'ERNAKULAM',
    //   phone: '9400584893',
    //   password: 'ENKM010',
    //   role: 'user',
    // },
    // {
    //   username: 'IDUKKI',
    //   phone: '8075081993',
    //   password: 'IDKI010',
    //   role: 'user',
    // },
  ];

  try {
    for (const userData of usersToSeed) {
      const existingUser = await User.findOne({ $or: [{ username: userData.username }, { phone: userData.phone }] });
      if (existingUser) {
        console.log(`User ${userData.username} already exists, skipping...`);
        continue;
      }
      const user = new User(userData);
      await user.save(); // Triggers the pre-save hook to hash password
    }
    return NextResponse.json({ message: 'All demo users seeded successfully (passwords hashed)' });
  } catch (error) {
    console.error('Seeding error:', error);
    return NextResponse.json(
      { message: 'Seeding failed', error: error.message },
      { status: 500 }
    );
  }
}