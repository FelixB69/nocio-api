import { Logger } from '@nestjs/common';
import type { Mail, Mailer } from '../application/mailer';

export class MailerConsole implements Mailer {
  private readonly logger = new Logger(MailerConsole.name);

  async send({ to, subject, text }: Mail): Promise<void> {
    this.logger.log(`${subject} (${to})\n${text}`);
  }
}
