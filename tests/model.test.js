const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { trainModel } = require('../lib/trainer');
const classifier = require('../lib/classifier');
const drafter = require('../lib/drafter');

const tmpModel = path.join(os.tmpdir(), `omniflow-email-model-test-${process.pid}.json`);

test('trainer trains the intent model with high held-out accuracy', () => {
  const artifact = trainModel({ modelPath: tmpModel });
  assert.ok(artifact.summary.examples >= 200);
  assert.equal(artifact.summary.intents, 14);
  assert.ok(artifact.metrics.heldOutAccuracy >= 0.9, `accuracy was ${artifact.metrics.heldOutAccuracy}`);
  assert.ok(artifact.metrics.heldOutMacroF1 >= 0.9, `macro F1 was ${artifact.metrics.heldOutMacroF1}`);
  assert.ok(artifact.weights.length === artifact.classes.length);
  assert.ok(fs.existsSync(tmpModel));
  fs.unlinkSync(tmpModel);
});

test('trained classifier recognizes key customer intents', () => {
  const cases = [
    {
      subject: 'URGENT: Billed twice for Annual Enterprise renewal invoice #INV-9921',
      body: 'Our company was debited $24,000 twice on October 25th for invoice #INV-9921. Please reverse the duplicate charge immediately.',
      expected: 'billing_dispute'
    },
    {
      subject: 'API Gateway returning 500 errors - production outage',
      body: 'Our production integration has been down since 04:00 UTC and every API request returns 500. Please investigate urgently.',
      expected: 'technical_outage'
    },
    {
      subject: 'Inbound RFP: Enterprise AI Operations Platform for 1,200 users',
      body: 'We are evaluating workflow automation platforms and would like a technical demo and enterprise pricing for 1,200 employees.',
      expected: 'sales_demo'
    },
    {
      subject: 'Annual vendor security audit: SOC 2 Type II and ISO 27001',
      body: 'Please provide your most recent SOC 2 Type II report, ISO 27001 certificate, and updated sub-processor list for our vendor review.',
      expected: 'compliance_request'
    },
    {
      subject: 'This is unacceptable - we are cancelling our contract',
      body: 'Our legal counsel is reviewing the repeated SLA failures. I want this escalated to your executive team immediately or we terminate.',
      expected: 'account_escalation'
    },
    {
      subject: 'Thank you - the platform has been excellent',
      body: 'Our team is very happy with the product and support. We really appreciate the quick help and would highly recommend it.',
      expected: 'feedback_positive'
    },
    {
      subject: 'Where is my order ORD-9824?',
      body: 'My order was supposed to arrive yesterday. Can you check the delivery status and send the tracking details?',
      expected: 'order_tracking'
    },
    {
      subject: 'Want to return defective keyboard',
      body: 'The item arrived damaged and I would like an exchange or a full refund. Please send a return label.',
      expected: 'returns_refunds'
    },
    {
      subject: 'Account locked out - cannot log in',
      body: 'I forgot my password and my account is locked after too many failed login attempts. Please help me reset it.',
      expected: 'account_access'
    },
    {
      subject: 'Question about smartwatch water resistance',
      body: 'Is the smartwatch suitable for swimming? Please share the specifications, price, and stock availability.',
      expected: 'product_inquiry'
    },
    {
      subject: 'Invoice INV-2026-8491 for October services',
      body: 'Please find attached our invoice referencing PO-8849-APEX. Kindly confirm receipt and process payment under Net 30 terms.',
      expected: 'invoice_payment'
    },
    {
      subject: 'Partnership proposal from consulting firm',
      body: 'We would like to become an implementation partner and resell your platform. Please connect us with business development.',
      expected: 'partnership'
    },
    {
      subject: 'Unsubscribe from marketing emails',
      body: 'Please remove my email address from your mailing list and stop sending promotional newsletters.',
      expected: 'unsubscribe'
    }
  ];

  for (const item of cases) {
    const result = classifier.classifyEmail(item);
    assert.equal(result.intentKey, item.expected, `${item.subject} classified as ${result.intentKey}`);
    assert.ok(result.confidence > 0.5, `low confidence for ${item.subject}: ${result.confidence}`);
  }
});

test('entity extraction finds invoice, order and amount references', () => {
  const result = classifier.classifyEmail({
    from: 'Marcus Vance <m.vance@solarsystems-corp.com>',
    subject: 'Billed twice for order ORD-9824 and invoice #INV-9921',
    body: 'Our company was debited $24,000 twice for invoice #INV-9921 and order ORD-9824. Please reverse the duplicate charge.'
  });
  assert.ok(result.entities.invoiceIds.includes('INV-9921'));
  assert.ok(result.entities.orderIds.includes('ORD-9824'));
  assert.ok(result.entities.amounts.some((amount) => amount.includes('24,000')));
  assert.equal(result.fromEmail, 'm.vance@solarsystems-corp.com');
  assert.equal(result.greetingName, 'Marcus');
});

test('drafter produces a context aware reply with customer and invoice details', async () => {
  const email = {
    from: 'Marcus Vance <m.vance@solarsystems-corp.com>',
    fromName: 'Marcus Vance',
    fromEmail: 'm.vance@solarsystems-corp.com',
    subject: 'URGENT: Billed twice for Annual Enterprise renewal invoice #INV-9921',
    body: 'Our company was debited $24,000 twice on October 25th for invoice #INV-9921. Please reverse the duplicate charge immediately.'
  };
  const analysis = classifier.classifyEmail(email);
  const draft = await drafter.generateDraft({ email, analysis, ticketId: 'EML-9001' });
  assert.match(draft.text, /Dear Marcus,/);
  assert.match(draft.text, /INV-9921/);
  assert.match(draft.text, /\$24,000/);
  assert.match(draft.text, /ticket #EML-9001/i);
  assert.match(draft.text, /30 minutes/);
  assert.match(draft.subject, /^Re:/);
  assert.ok(draft.html.includes('<p>'));
});
