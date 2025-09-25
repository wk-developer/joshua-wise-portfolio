import { NextRequest, NextResponse } from 'next/server';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

function generateShortCode(): string {
  return Math.random().toString(36).substring(2, 8);
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Validate URL
    try {
      new URL(url);
    } catch {
      return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
    }

    let shortCode: string;
    let exists: boolean;

    // Ensure unique short code
    do {
      shortCode = generateShortCode();
      const docRef = doc(db, 'urls', shortCode);
      const docSnap = await getDoc(docRef);
      exists = docSnap.exists();
    } while (exists);

    // Save to Firestore
    await setDoc(doc(db, 'urls', shortCode), {
      longUrl: url,
      createdAt: new Date(),
      clicks: 0,
    });

    const shortUrl = `${request.nextUrl.origin}/${shortCode}`;

    return NextResponse.json({ shortUrl });
  } catch (error) {
    console.error('Error shortening URL:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}