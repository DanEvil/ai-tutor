import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getYooKassaClient, getPlanConfig, type PlanKey, CurrencyEnum } from '@impulse/payments';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const CreateSubscriptionSchema = z.object({
  planId: z.enum(['monthly', 'annual']),
  returnUrl: z.string().url().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validation = CreateSubscriptionSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid request', details: validation.error.flatten() }, { status: 400 });
    }

    const { planId, returnUrl } = validation.data;
    const plan = getPlanConfig(planId);

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { id: true, email: true, name: true, subscription: { select: { yookassaCustomerId: true } } },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const client = getYooKassaClient();
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const finalReturnUrl = returnUrl || `${baseUrl}/dashboard?payment=success`;

    const idempotencyKey = client.generateIdempotencyKey(user.id, planId);

    const payment = await client.createPayment({
      amount: plan.amount,
      currency: CurrencyEnum.RUB,
      description: plan.name,
      userId: user.id,
      planId,
      returnUrl: finalReturnUrl,
      idempotencyKey,
      savePaymentMethod: true,
      capture: true,
      metadata: {
        userId: user.id,
        planId,
      },
    });

    if (payment.confirmation?.confirmation_url) {
      return NextResponse.json({
        confirmationUrl: payment.confirmation.confirmation_url,
        paymentId: payment.id,
      });
    }

    return NextResponse.json({ error: 'Failed to create payment' }, { status: 500 });
  } catch (error) {
    console.error('Create subscription error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}