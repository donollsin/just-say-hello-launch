// Base service class for common patterns
export abstract class BaseService {
  protected handleError(error: unknown, operation: string): never {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Error in ${operation}:`, error);
    throw new Error(`${operation} failed: ${message}`);
  }
  
  protected validateId(id: string | number, name: string = 'ID'): number {
    const numId = typeof id === 'string' ? parseInt(id, 10) : id;
    if (isNaN(numId) || numId <= 0) {
      throw new Error(`Invalid ${name}: ${id}`);
    }
    return numId;
  }
}