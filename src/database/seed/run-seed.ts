import AppDataSource from '../data-source';
import { seed } from './seed';

async function main() {
  await AppDataSource.initialize();
  try {
    const added = await seed(AppDataSource);
    console.log(
      `Seed: ${added.categories} categories, ${added.tickets} tickets, ${added.guestGroups} guest groups, ${added.tables} tables and ${added.budgetItems} budget items added.`,
    );
    console.log(`Join this wedding with the invitation code ${added.invitationCode}.`);
  } finally {
    await AppDataSource.destroy();
  }
}

void main();
