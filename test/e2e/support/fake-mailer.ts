import type { Mail, Mailer } from '@/shared/application/mailer';

export class FakeMailer implements Mailer {
  readonly sent: Mail[] = [];
  failing = false;
  stalled = false;

  async send(mail: Mail): Promise<void> {
    if (this.failing) throw new Error('The mail server is down');
    if (this.stalled) await new Promise(() => {});
    this.sent.push(mail);
  }

  lastLinkTo(email: string): string {
    const mail = this.sent.findLast(({ to }) => to === email);
    const link = mail?.text.match(/https?:\/\/\S+/)?.[0];
    if (!link) throw new Error(`No link was sent to ${email}`);
    return link;
  }

  reset(): void {
    this.sent.length = 0;
    this.failing = false;
    this.stalled = false;
  }
}
