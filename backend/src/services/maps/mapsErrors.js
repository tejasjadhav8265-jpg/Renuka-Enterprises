export class MapsError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "MapsError";
    this.statusCode = statusCode;
  }
}
