import test from 'node:test';
import assert from 'node:assert/strict';
import {bankOrderStatus, bankPayments} from '../public/bank-status.js';

test('a test payment is presented as a test, and a QR is not a completed payment', () => {
  const now = 1800000000000;
  assert.equal(bankOrderStatus({state: 'pending', qrExpiresAt: now + 1000}, now).key, 'active');
  assert.equal(bankOrderStatus({state: 'pending', qrExpiresAt: now - 1000}, now).key, 'expired');
  const paid = bankOrderStatus({state: 'paid', bankMode: 'operator-real-codi-test'}, now);
  assert.equal(paid.key, 'paid');
  assert.match(paid.label, /Prueba de \$0\.01 confirmada/);
});

test('duplicate payment events are counted once in the local summary', () => {
  const now = 1800000000000;
  const event = {id: 'a'.repeat(43), type: 'payment_confirmed', currency: 'MXN', amount: 0.01, receivedAt: now};
  const order = {id: 'synthetic-order', createdAt: now - 1000, paymentEvents: [event, event]};
  const payments = bankPayments([order], {now});
  assert.equal(payments.length, 1);
  assert.equal(payments[0].cents, 1);
});
