/** A failure the person should see. Codes and statuses: docs/04-data-contract.md, "Error shape and codes". */
export class AppError extends Error {
  /** `fields` is for form errors only: { fieldName: message }. */
  constructor(code, status, message, fields) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}
