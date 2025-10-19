import { NextResponse } from 'next/server';
import connectDB from '../../../../lib/db';
import Registration from '../../../../models/Registration';

export async function GET(_req, { params }) {
  await connectDB();
  try {
    const reg = await Registration.findById(params.id);
    if (!reg) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(reg);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  await connectDB();
  try {
    const body = await req.json();
    const allowed = ['fullName', 'phone', 'institutionName', 'institutionPlace', 'institutionZone'];
    const update = {};
    for (const key of allowed) if (key in body) update[key] = body[key];
    const reg = await Registration.findByIdAndUpdate(params.id, update, { new: true, runValidators: true });
    if (!reg) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(reg);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  await connectDB();
  try {
    const reg = await Registration.findByIdAndDelete(params.id);
    if (!reg) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}


