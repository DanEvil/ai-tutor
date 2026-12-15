import { NextRequest, NextResponse } from 'next/server';
import { getYooKassaClient, handleWebhookEvent, verifyWebhookSignature, parseWebhookEvent } from '@impulse/payments';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('webhook-signature') || '';
    const rawBody = await request.text();

    if (!verifyWebhookSignature(rawBody, signature)) {
      console.warn('Invalid webhook signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    let event;
    try {
      event = parseWebhookEvent(JSON.parse(rawBody));
    } catch {
      return NextResponse.json({ error: 'Invalid webhook payload' }, { status: 400 });
    }

    const result = await handleWebhookEvent(event);

    if (!result.success) {
      console.error('Webhook handling failed:', result.error);
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    if (result.data) {
      const { userId, yookassaCustomerId, yookassaSubscriptionId, status, currentPeriodEnd, plan } = result.data;

      const subscriptionData: any = {
        status,
        plan,
        yookassaCustomerId,
        yookassaSubscriptionId,
      };

      if (currentPeriodEnd) {
        subscriptionData.currentPeriodEnd = currentPeriodEnd;
      }

      if (status === 'active' && !currentPeriodEnd) {
        const planConfig = (await import('@impulse/payments')).getPlanConfig(plan);
        const trialDays = planConfig.trialDays || 0;
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + trialDays);
        subscriptionData.currentPeriodEnd = endDate;
      }

      await prisma.subscription.upsert({
        where: { userId },
        create: {
          userId,
          ...subscriptionData,
        },
        update: subscriptionData,
      });

      await prisma.user.update({
        where: { id: userId },
        data: {
          subscription: {
            upsert: {
              where: { userId },
              create: {
                userId,
                ...subscriptionData,
              },
              update: subscriptionData,
            },
          },
        },
      });

      await prisma.auditLog.create({
        data: {
          userId,
          action: 'subscription_webhook',
          entity: 'Subscription',
          entityId: userId,
          newData: { event: event.event, eventId: event.event_id, ...result.data },
        },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}