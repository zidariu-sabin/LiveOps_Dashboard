import { Request, Response } from 'express';
import { RunbookService } from '../../../application/services/runbook.service';
import { ApiCreateRunbookDto, ApiUpdateRunbookDto } from '../dtos/runbook.dto';
import { AuthRequest } from '../middlewares/auth.middleware';

export class RunbookController {
  constructor(private runbookService: RunbookService) {}

  getAll = async (req: Request, res: Response) => {
    try {
      const search = req.query['search'] as string;
      const runbooks = await this.runbookService.findAll(search);
      res.json(runbooks);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  };

  getOne = async (req: Request, res: Response) => {
    try {
      const runbook = await this.runbookService.findById(req.params['id']);
      if (!runbook) {
        res.status(404).json({ message: 'Runbook not found' });
        return;
      }
      res.json(runbook);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  };

  create = async (req: Request, res: Response) => {
    try {
      const dto = req.body as ApiCreateRunbookDto;
      const user = (req as AuthRequest).user;
      
      const createData = {
        ...dto,
        tags: dto.tags || [],
      };

      const runbook = await this.runbookService.create(createData, user as any);
      res.status(201).json(runbook);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  };

  update = async (req: Request, res: Response) => {
    try {
      const id = req.params['id'];
      const dto = req.body as ApiUpdateRunbookDto;
      const user = (req as AuthRequest).user;
      
      const runbook = await this.runbookService.update(id, dto, user as any);
      res.json(runbook);
    } catch (error: any) {
      if (error.message.includes('not found')) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  };

  delete = async (req: Request, res: Response) => {
    try {
      const id = req.params['id'];
      const user = (req as AuthRequest).user;
      
      await this.runbookService.delete(id, user as any);
      res.status(204).send();
    } catch (error: any) {
      if (error.message.includes('not found')) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  };
}
