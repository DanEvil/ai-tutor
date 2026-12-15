import { YooKassa, type YooKassaSdk, type Payments, CurrencyEnum } from '@webzaytsev/yookassa-ts-sdk';
import { randomUUID } from 'crypto';

export { CurrencyEnum };

export interface YooKassaConfig {
  shopId: string;
  secretKey: string;
  webhookSecret: string;
  isTest: boolean;
}

export interface CreatePaymentParams {
  amount: number;
  currency: CurrencyEnum;
  description: string;
  userId: string;
  planId: string;
  returnUrl: string;
  idempotencyKey?: string;
  savePaymentMethod?: boolean;
  capture?: boolean;
  metadata?: Record<string, string>;
}

export interface PaymentResponse {
  id: string;
  status: string;
  amount: { value: string; currency: string };
  confirmation?: { confirmation_url: string; type: string };
  created_at: string;
  description: string;
  metadata?: Record<string, string>;
  payment_method?: { type: string; id: string; saved: boolean };
  test: boolean;
  merchant_customer_id?: string;
}

class YooKassaClient {
  private sdk: YooKassaSdk;
  private config: YooKassaConfig;

  constructor(config: YooKassaConfig) {
    this.config = config;
    this.sdk = YooKassa({
      shop_id: config.shopId,
      secret_key: config.secretKey,
      debug: config.isTest,
    });
  }

  generateIdempotencyKey(userId: string, planId: string): string {
    return `payment_${userId}_${planId}_${Date.now()}_${randomUUID().slice(0, 8)}`;
  }

  async createPayment(params: CreatePaymentParams): Promise<PaymentResponse> {
    const idempotencyKey = params.idempotencyKey || this.generateIdempotencyKey(params.userId, params.planId);

    const payment = await this.sdk.payments.create({
      amount: {
        value: params.amount.toFixed(2),
        currency: params.currency,
      },
      description: params.description,
      capture: params.capture ?? true,
      save_payment_method: params.savePaymentMethod ?? false,
      confirmation: {
        type: 'redirect',
        return_url: params.returnUrl,
      },
      metadata: {
        userId: params.userId,
        planId: params.planId,
        ...params.metadata,
      },
    }, idempotencyKey);

    return payment as PaymentResponse;
  }

  async getPayment(paymentId: string): Promise<PaymentResponse> {
    const payment = await this.sdk.payments.load(paymentId);
    return payment as PaymentResponse;
  }

  async cancelPayment(paymentId: string, idempotencyKey?: string): Promise<PaymentResponse> {
    const payment = await this.sdk.payments.cancel(paymentId, idempotencyKey);
    return payment as PaymentResponse;
  }

  async refundPayment(
    paymentId: string,
    amount: number,
    currency: CurrencyEnum,
    idempotencyKey?: string
  ): Promise<PaymentResponse> {
    const refund = await this.sdk.refunds.create({
      payment_id: paymentId,
      amount: {
        value: amount.toFixed(2),
        currency,
      },
    }, idempotencyKey);

    return refund as unknown as PaymentResponse;
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', this.config.webhookSecret)
      .update(payload)
      .digest('base64');

    return crypto.timingSafeEqual(
      Buffer.from(signature, 'base64'),
      Buffer.from(expectedSignature, 'base64')
    );
  }

  getWebhookSecret(): string {
    return this.config.webhookSecret;
  }

  isTestMode(): boolean {
    return this.config.isTest;
  }
}

let clientInstance: YooKassaClient | null = null;

export function getYooKassaClient(): YooKassaClient {
  if (!clientInstance) {
    const shopId = process.env.YOOKASSA_SHOP_ID!;
    const secretKey = process.env.YOOKASSA_SECRET_KEY!;
    const webhookSecret = process.env.YOOKASSA_WEBHOOK_SECRET!;
    const isTest = process.env.YOOKASSA_TEST_MODE !== 'false';

    if (!shopId || !secretKey || !webhookSecret) {
      throw new Error('YooKassa environment variables not configured: YOOKASSA_SHOP_ID, YOOKASSA_SECRET_KEY, YOOKASSA_WEBHOOK_SECRET');
    }

    clientInstance = new YooKassaClient({ shopId, secretKey, webhookSecret, isTest });
  }
  return clientInstance;
}

export function resetYooKassaClient(): void {
  clientInstance = null;
}

export const PLAN_CONFIG = {
  monthly: {
    id: 'monthly',
    name: 'Месячная подписка',
    amount: 499,
    currency: CurrencyEnum.RUB,
    interval: 'month' as const,
    trialDays: 7,
    yookassaPlanId: process.env.YOOKASSA_PLAN_MONTHLY || 'plan_monthly',
  },
  annual: {
    id: 'annual',
    name: 'Годовая подписка (скидка 20%)',
    amount: 4790,
    currency: CurrencyEnum.RUB,
    interval: 'year' as const,
    trialDays: 14,
    yookassaPlanId: process.env.YOOKASSA_PLAN_ANNUAL || 'plan_annual',
  },
} as const;

export type PlanKey = keyof typeof PLAN_CONFIG;
export type PlanConfig = typeof PLAN_CONFIG[PlanKey];

export function getPlanConfig(planKey: PlanKey): PlanConfig {
  return PLAN_CONFIG[planKey];
}