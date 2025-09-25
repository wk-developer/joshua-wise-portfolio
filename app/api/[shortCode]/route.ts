import { NextRequest, NextResponse } from 'next/server';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export async function GET(
  request: NextRequest,
  { params }: { params: { shortCode: string } }
) {
  try {
    const shortCode = params.shortCode;

    const docRef = doc(db, 'urls', shortCode);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return NextResponse.json({ error: 'Short URL not found' }, { status: 404 });
    }

    const data = docSnap.data();
    const longUrl = data.longUrl;

    // Increment click count
    await updateDoc(docRef, {
      clicks: increment(1),
    });

    // Redirect to the original URL
    return NextResponse.redirect(longUrl);
  } catch (error) {
    console.error('Error redirecting:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}