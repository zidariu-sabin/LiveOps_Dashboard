import { Router } from 'express';
import { IncidentController } from '../controllers/incident.controller';
import { IncidentService } from '../../../application/services/incident.service';
import { TypeOrmIncidentRepository } from '../../../infrastructure/repositories/typeorm-incident.repository';
import { TypeOrmAuditLogRepository } from '../../../infrastructure/repositories/typeorm-audit-log.repository';
import { TypeOrmRunbookRepository } from '../../../infrastructure/repositories/typeorm-runbook.repository';
import { WebSocketRealTimeService } from '../../../infrastructure/services/websocket-real-time.service';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';
import { validationMiddleware } from '../middlewares/validation.middleware';
import { ApiCreateIncidentDto, ApiUpdateIncidentDto } from '../dtos/incident.dto';
import { UserRole } from '@liveops/shared';

const incidentRepository = new TypeOrmIncidentRepository();
const runbookRepository = new TypeOrmRunbookRepository();
const auditLogRepository = new TypeOrmAuditLogRepository();
export const realTimeService = new WebSocketRealTimeService();
const incidentService = new IncidentService(incidentRepository, runbookRepository, auditLogRepository, realTimeService);
const incidentController = new IncidentController(incidentService);

const router = Router();

router.use(authenticateToken);

router.get('/', incidentController.getAll);
router.get('/:id', incidentController.getOne);
router.get('/:id/audit-logs', incidentController.getAuditLogs);

router.post(
  '/',
  authorizeRole([UserRole.ADMIN, UserRole.AGENT]),
  validationMiddleware(ApiCreateIncidentDto),
  incidentController.create
);

router.patch(
  '/:id',
  authorizeRole([UserRole.ADMIN, UserRole.AGENT]),
  validationMiddleware(ApiUpdateIncidentDto, true),
  incidentController.update
);

router.post(
  '/:id/close',
  authorizeRole([UserRole.ADMIN, UserRole.AGENT]),
  incidentController.close
);

router.post(
  '/:id/runbooks/:runbookId',
  authorizeRole([UserRole.ADMIN, UserRole.AGENT]),
  incidentController.attachRunbook
);

router.delete(
  '/:id/runbooks/:runbookId',
  authorizeRole([UserRole.ADMIN, UserRole.AGENT]),
  incidentController.detachRunbook
);

export default router;
