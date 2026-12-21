import { loadConfig } from '@/config/app-config';
import AppDataSource from '../data-source';
import { seed } from './seed';

async function main() {
  await AppDataSource.initialize();
  try {
    const added = await seed(AppDataSource, loadConfig().weddingId);
    console.log(`Seed: ${added.categories} categories and ${added.tickets} tickets added.`);
  } finally {
    await AppDataSource.destroy();
  }
}

void main();
