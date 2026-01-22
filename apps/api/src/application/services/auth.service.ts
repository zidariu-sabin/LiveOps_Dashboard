import { UserRepository } from '../../domain/repositories/user.repository';
import { LoginDto, RegisterDto, AuthResponseDto, UserRole, User, JwtPayload } from '@liveops/shared';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export class AuthService {
  private userRepository: UserRepository;
  private readonly JWT_SECRET = process.env['JWT_SECRET'] || 'super-secret-dev-key';
  private readonly SALT_ROUNDS = 10;

  constructor(userRepository: UserRepository) {
    this.userRepository = userRepository;
  }

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const existingUser = await this.userRepository.findByUsername(dto.username);
    if (existingUser) {
      throw new Error('Username already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, this.SALT_ROUNDS);
    
    // Default to VIEWER if not specified
    const role = dto.role || UserRole.VIEWER;

    const newUser = await this.userRepository.create({
      username: dto.username,
      passwordHash,
      role,
    });

    return this.generateAuthResponse(newUser);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const userWithPass = await this.userRepository.findByUsernameWithPassword(dto.username);
    
    if (!userWithPass) {
      throw new Error('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(dto.password, userWithPass.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    // Strip password before returning or generating token payload
    const { passwordHash, ...cleanUser } = userWithPass;

    return this.generateAuthResponse(cleanUser);
  }

  private generateAuthResponse(user: User): AuthResponseDto {
    // Payload must match User interface for easier compatibility downstream
    const payload: JwtPayload = { id: user.id, username: user.username, role: user.role };
    const accessToken = jwt.sign(
      payload,
      this.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return {
      accessToken,
      user,
    };
  }
}