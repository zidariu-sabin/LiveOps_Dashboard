import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { AuthService } from '../../../application/services/auth.service';
import { TypeOrmUserRepository } from '../../../infrastructure/repositories/typeorm-user.repository';

// Dependency Injection Composition Root (for this module)
const userRepository = new TypeOrmUserRepository();
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);

const router = Router();

router.post('/login', authController.login);
router.post('/register', authController.register);

export default router;
