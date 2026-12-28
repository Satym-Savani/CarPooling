export interface UpiOrder {
  orderId: string;
  amountPaise: number;
  currency: 'INR';
  receipt: string;
}

export async function createUpiOrder(amountInr: number, receipt: string): Promise<UpiOrder> {
  return {
    orderId: `order_${Date.now()}`,
    amountPaise: Math.round(amountInr * 100),
    currency: 'INR',
    receipt,
  };
}
