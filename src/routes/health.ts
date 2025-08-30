import { HealthController } from '../controllers/healthController.js';

// Export health route handlers
export const healthzHandler = HealthController.liveness;
export const readyzHandler = HealthController.readiness;