import { Request, Response } from 'express';
import { IncidentService } from '../../../application/services/incident.service';
import { ApiCreateIncidentDto, ApiUpdateIncidentDto } from '../dtos/incident.dto';
import { AuthRequest } from '../middlewares/auth.middleware';

import { IncidentStatus, IncidentSeverity } from '@liveops/shared';
import { IncidentFilters } from '../../../domain/repositories/incident.repository';

export class IncidentController {
  constructor(private incidentService: IncidentService) {}

  getAll = async (req: Request, res: Response) => {
    try {
      const limit = parseInt(req.query['limit'] as string) || 20;
      const offset = parseInt(req.query['offset'] as string) || 0;
      
      const filters: IncidentFilters = {};
      if (req.query['status']) filters.status = req.query['status'] as IncidentStatus;
      if (req.query['severity']) filters.severity = req.query['severity'] as IncidentSeverity;
      if (req.query['search']) filters.search = req.query['search'] as string;

      const incidents = await this.incidentService.findAll(limit, offset, filters);
      res.json(incidents);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  };

  getOne = async (req: Request, res: Response) => {
    try {
      const incident = await this.incidentService.findById(req.params['id']);
      if (!incident) {
        res.status(404).json({ message: 'Incident not found' });
        return;
      }
      res.json(incident);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  };

  create = async (req: Request, res: Response) => {
    try {
      const dto = req.body as ApiCreateIncidentDto;
      const user = (req as AuthRequest).user;
      
      const createData = {
        ...dto,
        status: dto.status || IncidentStatus.NEW,
      };

      const incident = await this.incidentService.create(createData, user as any);
      res.status(201).json(incident);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  };

  update = async (req: Request, res: Response) => {
    try {
      const id = req.params['id'];
      const dto = req.body as ApiUpdateIncidentDto;
      const user = (req as AuthRequest).user;
      
      const incident = await this.incidentService.update(id, dto, dto.version, user as any);
      res.json(incident);
    } catch (error: any) {
      if (error.message.includes('Conflict')) {
        res.status(409).json({ message: error.message });
      } else if (error.message.includes('not found')) {
        res.status(404).json({ message: error.message });
      } else if (error.message.includes('Invalid status transition')) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  };

  close = async (req: Request, res: Response) => {
    try {
      const id = req.params['id'];
      const user = (req as AuthRequest).user;
      
      const incident = await this.incidentService.close(id, user as any);
      res.json(incident);
    } catch (error: any) {
      if (error.message.includes('not found')) {
        res.status(404).json({ message: error.message });
      } else if (error.message.includes('Invalid status transition')) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  };

  attachRunbook = async (req: Request, res: Response) => {
    try {
      const { id, runbookId } = req.params;
      const user = (req as AuthRequest).user;
      
      await this.incidentService.attachRunbook(id!, runbookId!, user as any);
      res.status(200).send();
    } catch (error: any) {
      if (error.message.includes('not found')) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  };

  detachRunbook = async (req: Request, res: Response) => {
    try {
      const { id, runbookId } = req.params;
      const user = (req as AuthRequest).user;
      
      await this.incidentService.detachRunbook(id!, runbookId!, user as any);
      res.status(200).send();
    } catch (error: any) {
      if (error.message.includes('not found')) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  };

  getAuditLogs = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const logs = await this.incidentService.findAuditLogs(id!);
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  };
}
