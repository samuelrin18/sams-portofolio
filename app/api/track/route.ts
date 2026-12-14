import { ActivityLogRepository } from '@/repositories/activity-log.repository';
import { EventType } from '@/types/activityLog';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const eventType: EventType = body.eventType;

    if (eventType !== 'PAGE_VIEW' && eventType !== 'DOWNLOAD_CV') {
      return NextResponse.json({ message: 'Invalid event type' }, { status: 400 });
    }

    // Mengambil metadata otomatis dari header request Vercel & Browser
    const userAgent = request.headers.get('user-agent') || 'Unknown';
    const country = request.headers.get('x-vercel-ip-country') || 'Local/Unknown';
    const referrer = request.headers.get('referer') || 'Direct';

    await ActivityLogRepository.create({
      eventType,
      pagePath: body.pagePath || '/',
      userAgent,
      country,
      referrer,
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
