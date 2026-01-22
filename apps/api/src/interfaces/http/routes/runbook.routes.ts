import { Router } from 'express';
import { RunbookController } from '../controllers/runbook.controller';
import { RunbookService } from '../../../application/services/runbook.service';
import { TypeOrmRunbookRepository } from '../../../infrastructure/repositories/typeorm-runbook.repository';
import { TypeOrmAuditLogRepository } from '../../../infrastructure/repositories/typeorm-audit-log.repository';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';
import { validationMiddleware } from '../middlewares/validation.middleware';
import { ApiCreateRunbookDto, ApiUpdateRunbookDto } from '../dtos/runbook.dto';
import { UserRole } from '@liveops/shared';

const runbookRepository = new TypeOrmRunbookRepository();
const auditLogRepository = new TypeOrmAuditLogRepository();
const runbookService = new RunbookService(runbookRepository, auditLogRepository);
const runbookController = new RunbookController(runbookService);

const router = Router();

router.use(authenticateToken);

router.get('/', runbookController.getAll);
router.get('/:id', runbookController.getOne);

router.post(
  '/',
  authorizeRole([UserRole.ADMIN, UserRole.AGENT]),
  validationMiddleware(ApiCreateRunbookDto),
  runbookController.create
);

router.patch(
  '/:id',
  authorizeRole([UserRole.ADMIN, UserRole.AGENT]),
  validationMiddleware(ApiUpdateRunbookDto, true),
  runbookController.update
);

router.delete(
  '/:id',
  authorizeRole([UserRole.ADMIN, UserRole.AGENT]),
  runbookController.delete
);

export default router;
