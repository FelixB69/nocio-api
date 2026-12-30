import type { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '@/app.module';
import type { BoardResponse } from '@/contexts/board/ticket/presentation/dtos/board.response';
import type { BudgetItemResponse } from '@/contexts/budget/presentation/dtos/budget-item.response';
import type { GuestGroupResponse } from '@/contexts/guest/presentation/dtos/guest-group.response';
import type { TableResponse } from '@/contexts/seating/presentation/dtos/table.response';
import { MAILER } from '@/shared/application/mailer';
import { configureApp } from '@/main.config';
import { FakeMailer } from './fake-mailer';

interface Credentials {
  readonly name: string;
  readonly email: string;
  readonly password: string;
}

export class TestApp {
  private cookies: string[] = [];

  private constructor(
    private readonly app: INestApplication<Server>,
    readonly mailer: FakeMailer,
  ) {}

  static async start(): Promise<TestApp> {
    const mailer = new FakeMailer();
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MAILER)
      .useValue(mailer)
      .compile();
    const app = module.createNestApplication<INestApplication<Server>>({
      logger: false,
      bodyParser: false,
    });
    configureApp(app);
    await app.listen(0);
    return new TestApp(app, mailer);
  }

  get http() {
    return request.agent(this.app.getHttpServer()).set('Cookie', this.cookies);
  }

  async openWedding(): Promise<void> {
    await this.reset();
    this.cookies = await this.openSession({
      name: 'Alice',
      email: 'alice@nocio.example',
      password: 'correct-horse',
    });
    await this.http.post('/wedding').expect(201);
  }

  async clearBoard(): Promise<void> {
    await this.app.get(DataSource).query('TRUNCATE tickets, categories');
  }

  async clearGuests(): Promise<void> {
    await this.app.get(DataSource).query('TRUNCATE guest_groups CASCADE');
  }

  async clearTables(): Promise<void> {
    await this.app.get(DataSource).query('TRUNCATE seating_tables CASCADE');
  }

  async clearBudget(): Promise<void> {
    await this.app.get(DataSource).query('TRUNCATE budget_items CASCADE');
  }

  async reset(): Promise<void> {
    this.cookies = [];
    this.mailer.reset();
    await this.app
      .get(DataSource)
      .query('TRUNCATE tickets, categories, users, verifications, weddings CASCADE');
  }

  get<T>(token: Type<T>): T {
    return this.app.get(token, { strict: false });
  }

  stop(): Promise<void> {
    return this.app.close();
  }

  signUp(user: Credentials) {
    return this.http.post('/api/auth/sign-up/email').send(user);
  }

  signIn({ email, password }: Omit<Credentials, 'name'>) {
    return this.http.post('/api/auth/sign-in/email').send({ email, password });
  }

  requestPasswordReset(email: string) {
    return this.http.post('/api/auth/request-password-reset').send({ email });
  }

  resetPassword(token: string, newPassword: string) {
    return this.http.post('/api/auth/reset-password').send({ token, newPassword });
  }

  openLink(link: string) {
    const { pathname, search } = new URL(link);
    return this.http.get(pathname + search);
  }

  async openSession(user: Credentials): Promise<string[]> {
    await this.signUp(user).expect(200);
    await this.openLink(this.mailer.lastLinkTo(user.email)).expect(302);
    const response = await this.signIn(user).expect(200);
    return response.get('Set-Cookie')!;
  }

  async createTicket(title: string, categoryId?: string): Promise<string> {
    const response = await this.http.post('/tickets').send({ title, categoryId }).expect(201);
    return (response.body as { id: string }).id;
  }

  async createCategory(name: string, color = 'GREEN'): Promise<string> {
    const response = await this.http.post('/categories').send({ name, color }).expect(201);
    return (response.body as { id: string }).id;
  }

  async createGuestGroup(name: string, ...names: string[]): Promise<string> {
    const guests = names.map((name) => ({ name }));
    const response = await this.http.post('/guest-groups').send({ name, guests }).expect(201);
    return (response.body as { id: string }).id;
  }

  async guestGroups(): Promise<GuestGroupResponse[]> {
    const response = await this.http.get('/guest-groups').expect(200);
    return response.body as GuestGroupResponse[];
  }

  async createTable(name: string, seatCount = 8, isCoupleTable = false): Promise<string> {
    const body = { name, seatCount, isCoupleTable };
    const response = await this.http.post('/tables').send(body).expect(201);
    return (response.body as { id: string }).id;
  }

  async tables(): Promise<TableResponse[]> {
    const response = await this.http.get('/tables').expect(200);
    return response.body as TableResponse[];
  }

  async createBudgetItem(name: string, estimateInCents?: number): Promise<string> {
    const body = { name, estimateInCents };
    const response = await this.http.post('/budget-items').send(body).expect(201);
    return (response.body as { id: string }).id;
  }

  async budgetItems(): Promise<BudgetItemResponse[]> {
    const response = await this.http.get('/budget-items').expect(200);
    return response.body as BudgetItemResponse[];
  }

  async board(): Promise<BoardResponse> {
    const response = await this.http.get('/board').expect(200);
    return response.body as BoardResponse;
  }

  async titles(): Promise<Record<string, string[]>> {
    const { columns } = await this.board();
    for (const { tickets } of columns) {
      const positions = tickets.map(({ position }) => position);
      if (positions.some((position, index) => position !== index)) {
        throw new Error(`Positions are not contiguous: ${positions.join(', ')}`);
      }
    }
    return Object.fromEntries(
      columns.map(({ status, tickets }) => [status, tickets.map(({ title }) => title)]),
    );
  }
}
