import { ApiProperty } from '@nestjs/swagger';

export class WeddingResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  readonly id!: string;

  @ApiProperty({ type: String, format: 'uuid', description: 'To share with the partner' })
  readonly invitationCode!: string;

  @ApiProperty({ type: String, format: 'date', nullable: true, example: '2027-06-19' })
  readonly date!: string | null;

  @ApiProperty({
    type: 'integer',
    nullable: true,
    example: 2_000_000,
    description: 'What the couple does not want to exceed, taxes included',
  })
  readonly maxBudgetInCents!: number | null;

  @ApiProperty({
    type: [String],
    example: ['Camille', 'Sacha'],
    description: 'Oldest account first',
  })
  readonly memberNames!: string[];
}
