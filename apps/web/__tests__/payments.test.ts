import { describe, it, expect, beforeEach, vi } from 'vitest';
import { POST as createSubscription } from '@/app/api/payments/create-subscription/route';
import { POST as webhook } from '@/app/api/payments/webhook/route';
import { POST as cancel } from '@/app/api/payments/cancel/route';
import { POST as portal } from '@/app/api/payments/portal/route';

vi.mock('@/lib/auth', () => ({
  getServerSession: vi.fn(),
}));

vi.mock('@impulse/payments', () => ({
  getYooKassaClient: vi.fn(),
  handleWebhookEvent: vi.fn(),
  verifyWebhookSignature: vi.fn(),
  getPlanConfig: vi.fn(),
  PLAN_CONFIG: {
    monthly: { id: 'monthly', name: 'Месячная', amount: 499, currency: 'RUB', interval: 'month', trialDays: 7, yookassaPlanId: 'plan_monthly' },
    annual: { id: 'annual', name: 'Годовая', amount: 4790, currency: 'RUB', interval: 'year', trialDays: 14, yookassaPlanId: 'plan_annual' },
  },
}));

vi.mock('@/lib/prisma', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    subscription: {
      upsert: vi.fn(),
      update: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
  },
}));

import { getServerSession } from '@/lib/auth';
import { getYooKassaClient, handleWebhookEvent, verifyWebhookSignature } from '@impulse/payments';
import prisma from '@/lib/prisma';

const mockSession = {
  user: { id: 'user_123', email: 'test@test.ru', name: 'Test User' },
};

const mockUser = {
  id: 'user_123',
  email: 'test@test.ru',
  name: 'Test User',
  yookassaCustomerId: null,
  subscription: null,
};

describe('Payments API Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (getServerSession as vi.Mock).mockResolvedValue(mockSession);
  });

  describe('POST /api/payments/create-subscription', () => {
    it('returns 401 when not authenticated', async () => {
      (getServerSession as vi.Mock).mockResolvedValue(null);

      const request = new Request('http://localhost/api/payments/create-subscription', {
        method: 'POST',
        body: JSON.stringify({ planId: 'monthly' }),
      });

      const response = await createSubscription(request);
      expect(response.status).toBe(401);
    });

    it('returns 400 for invalid planId', async () => {
      const request = new Request('http://localhost/api/payments/create-subscription', {
        method: 'POST',
        body: JSON.stringify({ planId: 'invalid' }),
      });

      const response = await createSubscription(request);
      expect(response.status).toBe(400);
    });

    it('creates payment and returns confirmation URL', async () => {
      (prisma.user.findUnique as vi.Mock).mockResolvedValue(mockUser);

      const mockClient = {
        generateIdempotencyKey: vi.fn().mockReturnValue('idem_key_123'),
        createPayment: vi.fn().mockResolvedValue({
          id: 'pay_123',
          confirmation: { confirmation_url: 'https://yookassa.ru/pay/pay_123' },
        }),
        createCustomer: vi.fn().mockResolvedValue({ id: 'cust_123' }),
      };
      (getYooKassaClient as vi.Mock).mockReturnValue(mockClient);

      const request = new Request('http://localhost/api/payments/create-subscription', {
        method: 'POST',
        body: JSON.stringify({ planId: 'monthly' }),
      });

      const response = await createSubscription(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.confirmationUrl).toBe('https://yookassa.ru/pay/pay_123');
      expect(data.paymentId).toBe('pay_123');
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user_123' },
        data: { yookassaCustomerId: 'cust_123' },
      });
    });
  });

  describe('POST /api/payments/webhook', () => {
    it('returns 400 for invalid signature', async () => {
      (verifyWebhookSignature as vi.Mock).mockReturnValue(false);

      const request = new Request('http://localhost/api/payments/webhook', {
        method: 'POST',
        headers: { 'webhook-signature': 'invalid' },
        body: JSON.stringify({ event: 'payment.succeeded' }),
      });

      const response = await webhook(request);
      expect(response.status).toBe(400);
    });

    it('processes payment.succeeded event', async () => {
      (verifyWebhookSignature as vi.Mock).mockReturnValue(true);
      (handleWebhookEvent as vi.Mock).mockResolvedValue({
        success: true,
        data: {
          userId: 'user_123',
          yookassaCustomerId: 'cust_123',
          yookassaSubscriptionId: 'sub_123',
          status: 'active',
          currentPeriodEnd: new Date(),
          plan: 'monthly',
        },
      });

      const request = new Request('http://localhost/api/payments/webhook', {
        method: 'POST',
        headers: { 'webhook-signature': 'valid_sig' },
        body: JSON.stringify({
          event: 'payment.succeeded',
          event_id: 'evt_123',
          object: { id: 'pay_123', metadata: { userId: 'user_123', planId: 'monthly' } },
        }),
      });

      const response = await webhook(request);
      expect(response.status).toBe(200);
      expect(prisma.subscription.upsert).toHaveBeenCalled();
      expect(prisma.auditLog.create).toHaveBeenCalled();
    });
  });

  describe('POST /api/payments/cancel', () => {
    it('returns 401 when not authenticated', async () => {
      (getServerSession as vi.Mock).mockResolvedValue(null);

      const request = new Request('http://localhost/api/payments/cancel', { method: 'POST' });
      const response = await cancel(request);
      expect(response.status).toBe(401);
    });

    it('returns 404 when no subscription', async () => {
      (prisma.user.findUnique as vi.Mock).mockResolvedValue({ ...mockUser, subscription: null });

      const request = new Request('http://localhost/api/payments/cancel', { method: 'POST' });
      const response = await cancel(request);
      expect(response.status).toBe(404);
    });

    it('cancels subscription via YooKassa', async () => {
      (prisma.user.findUnique as vi.Mock).mockResolvedValue({
        ...mockUser,
        subscription: { yookassaSubscriptionId: 'sub_123' },
      });

      const mockClient = {
        cancelSubscription: vi.fn().mockResolvedValue({ id: 'sub_123', status: 'canceled' }),
      };
      (getYooKassaClient as vi.Mock).mockReturnValue(mockClient);

      const request = new Request('http://localhost/api/payments/cancel', { method: 'POST' });
      const response = await cancel(request);

      expect(response.status).toBe(200);
      expect(mockClient.cancelSubscription).toHaveBeenCalled();
      expect(prisma.subscription.update).toHaveBeenCalledWith({
        where: { userId: 'user_123' },
        data: { status: 'canceled', cancelAtPeriodEnd: true },
      });
    });
  });

  describe('POST /api/payments/portal', () => {
    it('returns 401 when not authenticated', async () => {
      (getServerSession as vi.Mock).mockResolvedValue(null);

      const request = new Request('http://localhost/api/payments/portal', { method: 'POST' });
      const response = await portal(request);
      expect(response.status).toBe(401);
    });

    it('returns 404 when no customer ID', async () => {
      (prisma.user.findUnique as vi.Mock).mockResolvedValue({ ...mockUser, yookassaCustomerId: null });

      const request = new Request('http://localhost/api/payments/portal', { method: 'POST' });
      const response = await portal(request);
      expect(response.status).toBe(404);
    });

    it('creates portal session', async () => {
      (prisma.user.findUnique as vi.Mock).mockResolvedValue({ ...mockUser, yookassaCustomerId: 'cust_123' });

      const mockClient = {
        createCustomerPortalSession: vi.fn().mockResolvedValue({ url: 'https://yookassa.ru/portal/session_123' }),
      };
      (getYooKassaClient as vi.Mock).mockReturnValue(mockClient);

      const request = new Request('http://localhost/api/payments/portal', { method: 'POST' });
      const response = await portal(request);

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.url).toBe('https://yookassa.ru/portal/session_123');
    });
  });
});