import { InvalidInputError } from './domain.error';

export class InvalidIdError extends InvalidInputError {
  readonly code = 'ID.INVALID';

  constructor() {
    super("L'identifiant est invalide.");
  }
}
