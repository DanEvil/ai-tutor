import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { id: true, subscription: { select: { yookassaCustomerId: true } } },
    });

    if (!user?.subscription?.yookassaCustomerId) {
      return NextResponse.json({ error: 'No payment customer found' }, { status: 404 });
    }

    // YooKassa doesn't provide a customer portal session API in the SDK.
    // Redirect to YooKassa's merchant dashboard or provide a self-service page.
    // For now, return the YooKassa dashboard URL where users can manage their payment methods.
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const returnUrl = `${baseUrl}/dashboard/subscription`;

    // In production, you might want to build a self-service portal or
    // redirect to a YooKassa-provided management page if available
    return NextResponse.json({
      url: `https://yookassa.ru/checkout/saved-payment-methods?shop_id=${process.env.YOOKASSA_SHOP_ID}&return_url=${encodeURIComponent(returnUrl)}`,
    });
  } catch (error) {
    console.error('Customer portal error:', error);
    return NextResponse.json({ error: 'Failed to create portal session' }, { status: 500 });
  }
}