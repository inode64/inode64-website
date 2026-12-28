export class Formatter {
  static formatDate(value: Date): string {
    const date = new Date(value);
    return Intl.DateTimeFormat("es-ES", {
      year: "numeric",
      month: "long",
      day: "2-digit",
      // Front matter dates have no time, so they are read as midnight UTC.
      timeZone: "UTC",
    }).format(date);
  }
}
