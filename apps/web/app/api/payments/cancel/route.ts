import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getYooKassaClient } from '@impulse/payments';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { id: true, subscription: { select: { yookassaSubscriptionId: true, yookassaCustomerId: true } } },
    });

    if (!user?.subscription?.yookassaCustomerId) {
      return NextResponse.json({ error: 'No active subscription found' }, { status: 404 });
    }

    // Note: YooKassa handles subscriptions via recurring payments with saved payment methods.
    // We don't cancel via API directly; instead we mark the subscription as canceled locally
    // and stop creating new payments. The payment_method.active webhook can be used to track
    // when a payment method is deactivated.

    await prisma.subscription.update({
      where: { userId: user.id },
      data: {
        status: 'CANCELED',
        cancelAtPeriodEnd: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'subscription_cancel',
        entity: 'Subscription',
        entityId: user.id,
        newData: { yookassaCustomerId: user.subscription.yookassaCustomerId },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    return NextResponse.json({ error: 'Failed to cancel subscription' }, { status: 500 });
  }
}