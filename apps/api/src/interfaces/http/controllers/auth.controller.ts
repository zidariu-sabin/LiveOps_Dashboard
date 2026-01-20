import { Request, Response } from 'express';
import { AuthService } from '../../../application/services/auth.service';
import { LoginDto, RegisterDto } from '@liveops/shared';

export class AuthController {
  private authService: AuthService;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  login = async (req: Request, res: Response) => {
    try {
      const dto = req.body as LoginDto; // In a real app, use middleware for DTO validation
      const result = await this.authService.login(dto);
      res.json(result);
    } catch (error: any) {
      res.status(401).json({ message: error.message });
    }
  };

  register = async (req: Request, res: Response) => {
    try {
      const dto = req.body as RegisterDto;
      const result = await this.authService.register(dto);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  };
}
