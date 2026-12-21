import type { INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '@/app.module';
import type { BoardResponse } from '@/contexts/board/ticket/presentation/dtos/board.response';
import { configureApp } from '@/main.config';

export class TestApp {
  private cookies: string[] = [];

  private constructor(private readonly app: INestApplication<Server>) {}

  static async start(): Promise<TestApp> {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = module.createNestApplication<INestApplication<Server>>({
      logger: false,
      bodyParser: false,
    });
    configureApp(app);
    // One listening server, so that concurrent requests really reach the API together.
    await app.listen(0);
    return new TestApp(app);
  }

  /** Sends the session opened by `openWedding`, if any. */
  get http() {
    return request.agent(this.app.getHttpServer()).set('Cookie', this.cookies);
  }

  async openWedding(): Promise<void> {
    await this.reset();
    this.cookies = await this.signUp({
      name: 'Alice',
      email: 'alice@nocio.example',
      password: 'correct-horse',
    });
    await this.http.post('/wedding').expect(201);
  }

  async clearBoard(): Promise<void> {
    await this.app.get(DataSource).query('TRUNCATE tickets, categories');
  }

  async reset(): Promise<void> {
    this.cookies = [];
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

  async signUp(user: { name: string; email: string; password: string }): Promise<string[]> {
    const response = await this.http.post('/api/auth/sign-up/email').send(user).expect(200);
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
