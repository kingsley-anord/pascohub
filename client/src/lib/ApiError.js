/** Every failed request, mock or real, throws this (docs/04-data-contract.md, "Error shape and codes"). */
export class ApiError extends Error {
  constructor(code, message, { status = 0, fields } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}
