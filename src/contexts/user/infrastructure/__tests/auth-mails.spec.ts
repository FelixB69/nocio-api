import { describe, expect, it } from 'vitest';
import { confirmationMail } from '../auth-mails';

describe('confirmationMail', () => {
  it('should carry the link in both versions, given a link with several parameters', () => {
    const mail = confirmationMail('alice@nocio.example', 'https://api.example/verify?a=1&b=2');

    expect(mail.to).toBe('alice@nocio.example');
    expect(mail.text).toContain('https://api.example/verify?a=1&b=2');
    expect(mail.html).toContain('href="https://api.example/verify?a=1&amp;b=2"');
  });
});
