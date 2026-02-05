export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;

    // Fix prototype chain (important in TS)
    Object.setPrototypeOf(this, HttpError.prototype);
  }
}
