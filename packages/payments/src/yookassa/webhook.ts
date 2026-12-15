import { getYooKassaClient, type PlanConfig, PLAN_CONFIG, type PlanKey } from './client';
import { parseNotification, type PaymentNotification, type RefundNotification } from '@webzaytsev/yookassa-ts-sdk';
import { z } from 'zod';

export type WebhookEventType =
  | 'payment.succeeded'
  | 'payment.canceled'
  | 'payment.waiting_for_capture'
  | 'refund.succeeded'
  | 'payout.succeeded'
  | 'payout.canceled'
  | 'payment_method.active';

export interface WebhookEvent {
  event: WebhookEventType;
  event_id: string;
  object: any;
}

export interface ProcessedEvent {
  eventId: string;
  processedAt: Date;
  eventType: string;
}

const ProcessedEventSchema = z.object({
  eventId: z.string(),
  processedAt: z.date(),
  eventType: z.string(),
});

const inMemoryProcessedEvents = new Map<string, ProcessedEvent>();

export function markEventProcessed(eventId: string, eventType: string): void {
  inMemoryProcessedEvents.set(eventId, {
    eventId,
    processedAt: new Date(),
    eventType,
  });
}

export function isEventProcessed(eventId: string): boolean {
  return inMemoryProcessedEvents.has(eventId);
}

export function clearProcessedEvents(): void {
  inMemoryProcessedEvents.clear();
}

export interface SubscriptionUpdateData {
  userId: string;
  yookassaCustomerId: string;
  yookassaSubscriptionId?: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete';
  currentPeriodEnd?: Date;
  plan: PlanKey;
}

export function parseWebhookEvent(body: unknown): WebhookEvent {
  const notification = parseNotification(body);
  return {
    event: notification.event as WebhookEventType,
    event_id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    object: notification.object,
  };
}

export async function handleWebhookEvent(event: WebhookEvent): Promise<{ success: boolean; data?: SubscriptionUpdateData; error?: string }> {
  if (isEventProcessed(event.event_id)) {
    return { success: true, error: 'Event already processed' };
  }

  const client = getYooKassaClient();

  try {
    switch (event.event) {
      case 'payment.succeeded': {
        const payment = event.object as PaymentNotification['object'];
        const metadata = payment.metadata || {};
        const userId = metadata.userId;
        const planKey = (metadata.planId as PlanKey) || 'monthly';

        if (!userId) {
          return { success: false, error: 'Missing userId in payment metadata' };
        }

        // Extract payment method ID if saved
        let yookassaCustomerId = '';
        if (payment.payment_method && 'saved' in payment.payment_method && payment.payment_method.saved) {
          yookassaCustomerId = payment.payment_method.id;
        }

        markEventProcessed(event.event_id, event.event);
        return {
          success: true,
          data: {
            userId,
            yookassaCustomerId,
            yookassaSubscriptionId: undefined,
            status: 'active',
            currentPeriodEnd: payment.expires_at ? new Date(payment.expires_at) : undefined,
            plan: planKey,
          },
        };
      }

      case 'payment.canceled': {
        const payment = event.object as PaymentNotification['object'];
        const metadata = payment.metadata || {};
        const userId = metadata.userId;

        if (!userId) {
          return { success: false, error: 'Missing userId in payment metadata' };
        }

        markEventProcessed(event.event_id, event.event);
        return {
          success: true,
          data: {
            userId,
            yookassaCustomerId: '',
            status: 'canceled',
            plan: 'monthly',
          },
        };
      }

      case 'refund.succeeded': {
        const refund = event.object as RefundNotification['object'];
        const payment = refund.payment_id;
        return {
          success: true,
          error: `Refund succeeded for payment ${payment}, but no user mapping available`,
        };
      }

      case 'payment_method.active': {
        const paymentMethod = event.object;
        return {
          success: true,
          error: `Payment method ${paymentMethod.id} activated, but no user mapping available`,
        };
      }

      case 'payout.succeeded':
      case 'payout.canceled':
        markEventProcessed(event.event_id, event.event);
        return { success: true, error: `Payout event ${event.event} logged but not handled` };

      default:
        markEventProcessed(event.event_id, event.event);
        return { success: true, error: `Unhandled event type: ${event.event}` };
    }
  } catch (error) {
    return {
      success: false,
      error: `Webhook handling failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

export function verifyWebhookSignature(payload: string, signature: string): boolean {
  const client = getYooKassaClient();
  return client.verifyWebhookSignature(payload, signature);
}