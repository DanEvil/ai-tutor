import { describe, it, expect, beforeEach, vi } from 'vitest';
import { handleWebhookEvent, verifyWebhookSignature, markEventProcessed, isEventProcessed, clearProcessedEvents } from '../src/yookassa/webhook';
import { getYooKassaClient, resetYooKassaClient } from '../src/yookassa/client';

describe('YooKassa Webhook', () => {
  beforeEach(() => {
    clearProcessedEvents();
    resetYooKassaClient();
    vi.resetModules();

    process.env.YOOKASSA_SHOP_ID = 'test_shop_id';
    process.env.YOOKASSA_SECRET_KEY = 'test_secret_key';
    process.env.YOOKASSA_WEBHOOK_SECRET = 'test_webhook_secret';
    process.env.YOOKASSA_TEST_MODE = 'true';
  });

  describe('verifyWebhookSignature', () => {
    it('rejects invalid signature', () => {
      const payload = JSON.stringify({ event: 'payment.succeeded' });
      const result = verifyWebhookSignature(payload, 'invalid-signature');
      expect(result).toBe(false);
    });

    it('accepts valid HMAC-SHA256 signature', () => {
      const payload = JSON.stringify({ event: 'payment.succeeded', object: { id: 'test_payment' } });
      const crypto = require('crypto');
      const signature = crypto
        .createHmac('sha256', 'test_webhook_secret')
        .update(payload)
        .digest('base64');

      const result = verifyWebhookSignature(payload, signature);
      expect(result).toBe(true);
    });

    it('handles empty payload', () => {
      const payload = '';
      const crypto = require('crypto');
      const signature = crypto
        .createHmac('sha256', 'test_webhook_secret')
        .update(payload)
        .digest('base64');

      const result = verifyWebhookSignature(payload, signature);
      expect(result).toBe(true);
    });
  });

  describe('handleWebhookEvent - idempotency', () => {
    it('returns success for duplicate event_id', async () => {
      const event = {
        event: 'payment.succeeded' as const,
        event_id: 'evt_duplicate_test',
        object: {
          id: 'test_payment',
          metadata: { userId: 'user_123', planId: 'monthly' },
          payment_method: { saved: false },
        },
      };

      const result1 = await handleWebhookEvent(event);
      expect(result1.success).toBe(true);

      const result2 = await handleWebhookEvent(event);
      expect(result2.success).toBe(true);
      expect(result2.error).toBe('Event already processed');
    });

    it('tracks processed events in memory', async () => {
      const event = {
        event: 'payment.succeeded' as const,
        event_id: 'evt_track_test',
        object: {
          id: 'test_payment',
          metadata: { userId: 'user_123', planId: 'monthly' },
          payment_method: { saved: false },
        },
      };

      expect(isEventProcessed('evt_track_test')).toBe(false);

      await handleWebhookEvent(event);

      expect(isEventProcessed('evt_track_test')).toBe(true);
    });
  });

  describe('handleWebhookEvent - payment.succeeded', () => {
    it('returns subscription update data for successful payment', async () => {
      const event = {
        event: 'payment.succeeded' as const,
        event_id: 'evt_payment_success_1',
        object: {
          id: 'test_payment_1',
          metadata: { userId: 'user_456', planId: 'annual' },
          payment_method: { saved: true, id: 'pm_test_123' },
          expires_at: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
        },
      };

      const result = await handleWebhookEvent(event);

      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        userId: 'user_456',
        yookassaCustomerId: 'pm_test_123',
        yookassaSubscriptionId: undefined,
        status: 'active',
        currentPeriodEnd: expect.any(Date),
        plan: 'annual',
      });
    });

    it('handles payment without saved payment method', async () => {
      const event = {
        event: 'payment.succeeded' as const,
        event_id: 'evt_payment_success_2',
        object: {
          id: 'test_payment_2',
          metadata: { userId: 'user_789', planId: 'monthly' },
          payment_method: { saved: false },
          expires_at: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
        },
      };

      const result = await handleWebhookEvent(event);

      expect(result.success).toBe(true);
      expect(result.data?.userId).toBe('user_789');
      expect(result.data?.yookassaCustomerId).toBe('');
      expect(result.data?.status).toBe('active');
      expect(result.data?.plan).toBe('monthly');
    });

    it('returns error when userId missing in metadata', async () => {
      const event = {
        event: 'payment.succeeded' as const,
        event_id: 'evt_payment_no_user',
        object: {
          id: 'test_payment_3',
          metadata: { planId: 'monthly' },
          payment_method: { saved: false },
        },
      };

      const result = await handleWebhookEvent(event);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Missing userId in payment metadata');
    });
  });

  describe('handleWebhookEvent - payment.canceled', () => {
    it('returns canceled status for canceled payment', async () => {
      const event = {
        event: 'payment.canceled' as const,
        event_id: 'evt_payment_canceled_1',
        object: {
          id: 'test_payment_canceled',
          metadata: { userId: 'user_cancel', planId: 'monthly' },
        },
      };

      const result = await handleWebhookEvent(event);

      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        userId: 'user_cancel',
        yookassaCustomerId: '',
        status: 'canceled',
        plan: 'monthly',
      });
    });
  });

  describe('handleWebhookEvent - subscription events', () => {
    it('handles subscription.succeeded', async () => {
      const event = {
        event: 'subscription.succeeded' as const,
        event_id: 'evt_sub_success_1',
        object: {
          id: 'sub_test_123',
          customer_id: 'cust_test_123',
          metadata: { userId: 'user_sub', planId: 'annual' },
          end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        },
      };

      const result = await handleWebhookEvent(event);

      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        userId: 'user_sub',
        yookassaCustomerId: 'cust_test_123',
        yookassaSubscriptionId: 'sub_test_123',
        status: 'active',
        currentPeriodEnd: expect.any(Date),
        plan: 'annual',
      });
    });

    it('handles subscription.canceled', async () => {
      const event = {
        event: 'subscription.canceled' as const,
        event_id: 'evt_sub_canceled_1',
        object: {
          id: 'sub_test_456',
          customer_id: 'cust_test_456',
          metadata: { userId: 'user_sub_cancel', planId: 'monthly' },
        },
      };

      const result = await handleWebhookEvent(event);

      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        userId: 'user_sub_cancel',
        yookassaCustomerId: 'cust_test_456',
        yookassaSubscriptionId: 'sub_test_456',
        status: 'canceled',
        plan: 'monthly',
      });
    });

    it('handles subscription.pending', async () => {
      const event = {
        event: 'subscription.pending' as const,
        event_id: 'evt_sub_pending_1',
        object: {
          id: 'sub_test_789',
          customer_id: 'cust_test_789',
          metadata: { userId: 'user_sub_pending', planId: 'monthly' },
        },
      };

      const result = await handleWebhookEvent(event);

      expect(result.success).toBe(true);
      expect(result.data?.status).toBe('incomplete');
    });
  });

  describe('handleWebhookEvent - unknown event', () => {
    it('handles unknown event type gracefully', async () => {
      const event = {
        event: 'unknown.event' as any,
        event_id: 'evt_unknown_1',
        object: { id: 'test' },
      };

      const result = await handleWebhookEvent(event);

      expect(result.success).toBe(true);
      expect(result.error).toContain('Unhandled event type');
    });
  });
});