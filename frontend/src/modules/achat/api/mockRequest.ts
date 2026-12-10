export async function simulateRequest<T>(endpoint: string, operation: () => T): Promise<T> {
  await new Promise<void>((resolve) => window.setTimeout(resolve, 180));

  try {
    return operation();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur inconnue';
    throw new Error(`${endpoint} — ${message}`);
  }
}

export function nextId(): number {
  return Date.now() + Math.floor(Math.random() * 1000);
}
