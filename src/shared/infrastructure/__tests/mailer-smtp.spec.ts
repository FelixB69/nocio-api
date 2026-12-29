import { type AddressInfo, createServer, type Server, type Socket } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { MailerSmtp } from '../mailer-smtp';

const MAIL = { to: 'alice@nocio.example', subject: 'Bonjour', text: 'Texte', html: '<p>HTML</p>' };

let server: Server;
afterEach(() => new Promise((resolve) => server.close(resolve)));

async function startSmtpServer(): Promise<{ url: string; received: () => string }> {
  let received = '';
  const reply = (socket: Socket, chunk: Buffer) => {
    const text = chunk.toString();
    received += text;
    if (text.startsWith('DATA')) socket.write('354 go\r\n');
    else if (text.startsWith('QUIT')) socket.end('221 bye\r\n');
    else if (!received.includes('DATA') || text.endsWith('\r\n.\r\n')) socket.write('250 ok\r\n');
  };
  server = createServer((socket) => {
    socket.write('220 ready\r\n');
    socket.on('data', (chunk) => reply(socket, chunk));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return { url: `smtp://127.0.0.1:${port}`, received: () => received };
}

describe('MailerSmtp', () => {
  it('should deliver both versions from the configured sender, given a mail', async () => {
    const { url, received } = await startSmtpServer();
    const mailer = new MailerSmtp(url, 'Nocio <noreply@nocio.example>');

    await mailer.send(MAIL);

    expect(received()).toContain('MAIL FROM:<noreply@nocio.example>');
    expect(received()).toContain('RCPT TO:<alice@nocio.example>');
    expect(received()).toContain('Texte');
    expect(received()).toContain('<p>HTML</p>');
  });
});
