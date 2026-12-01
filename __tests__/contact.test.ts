import { askTrustedPersonText, callUrl, cleanPhone, isValidPhone, smsUrl } from '@/utils/contact';

describe('contact helpers', () => {
  it('cleans phone numbers for tel: links', () => {
    expect(cleanPhone('(555) 010-0199')).toBe('5550100199');
    expect(cleanPhone(' +1 555 010 0199 ')).toBe('+15550100199');
    expect(callUrl('555-010-0199')).toBe('tel:5550100199');
  });

  it('checks that a phone number is plausible', () => {
    expect(isValidPhone('555-010-0199')).toBe(true);
    expect(isValidPhone('12')).toBe(false);
    expect(isValidPhone('')).toBe(false);
  });

  it('builds an sms link with the message', () => {
    const url = smsUrl('5550100199', 'Is this real?');
    expect(url).toMatch(/^sms:5550100199[?&]body=Is%20this%20real%3F$/);
  });

  it('writes a friendly text to the trusted person', () => {
    const text = askTrustedPersonText('Maria', 'Pay now');
    expect(text).toContain('Hi Maria');
    expect(text).toContain('"Pay now"');
    expect(askTrustedPersonText('Maria', 'x'.repeat(1000)).length).toBeLessThan(700);
  });
});
