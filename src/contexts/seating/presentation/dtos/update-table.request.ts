import { PartialType } from '@nestjs/swagger';
import { CreateTableRequest } from './create-table.request';

export class UpdateTableRequest extends PartialType(CreateTableRequest) {}
