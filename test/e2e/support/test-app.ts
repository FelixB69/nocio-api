import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '@/app.module';
import type { BoardResponse } from '@/contexts/board/ticket/presentation/dtos/board.response';
import { configureApp } from '@/main.config';

export class TestApp {
  private constructor(private readonly app: INestApplication<Server>) {}

  static async start(): Promise<TestApp> {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = module.createNestApplication<INestApplication<Server>>({ logger: false });
    configureApp(app);
    // One listening server, so that concurrent requests really reach the API together.
    await app.listen(0);
    return new TestApp(app);
  }

  get http() {
    return request(this.app.getHttpServer());
  }

  async reset(): Promise<void> {
    await this.app.get(DataSource).query('TRUNCATE tickets, categories');
  }

  stop(): Promise<void> {
    return this.app.close();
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

  /** Titles by column; also checks that the positions are 0..n-1. */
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
