import { PartialType } from '@nestjs/swagger';
import { AddQuoteRequest } from './add-quote.request';

export class UpdateQuoteRequest extends PartialType(AddQuoteRequest, {
  skipNullProperties: false,
}) {}
