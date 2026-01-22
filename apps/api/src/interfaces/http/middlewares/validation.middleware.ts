import { Request, Response, NextFunction } from 'express';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

export function validationMiddleware<T extends object>(type: new () => T, skipMissingProperties = false) {
  return (req: Request, res: Response, next: NextFunction) => {
    const dto = plainToInstance(type, req.body);
    validate(dto, { skipMissingProperties }).then((errors) => {
      if (errors.length > 0) {
        const message = errors.map((error) => Object.values(error.constraints || {})).join(', ');
        res.status(400).json({ message: `Validation failed: ${message}` });
      } else {
        req.body = dto;
        next();
      }
    });
  };
}
