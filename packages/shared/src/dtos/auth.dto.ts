import { UserRole } from '../index';

export class LoginDto {
  username!: string;
  password!: string;
}

export class RegisterDto {
  username!: string;
  password!: string;
  role?: UserRole; // Optional, defaults to viewer in backend logic
}

export class AuthResponseDto {
  accessToken!: string;
  user!: {
    id: string;
    username: string;
    role: UserRole;
  };
}

export interface JwtPayload {
  userId: string;
  username: string;
  role: UserRole;
}
