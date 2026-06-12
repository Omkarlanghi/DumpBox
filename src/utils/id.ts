export function generateId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return "id_" + Date.now() + "_" + Math.random().toString(36).slice(2, 9) + "_" + Math.random().toString(36).slice(2, 5);
  }
}
