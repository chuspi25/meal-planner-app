import { Request, Response } from 'express';
import { AuthService } from '../AuthService';

/**
 * AuthController
 * Maneja las peticiones HTTP relacionadas con autenticación
 */
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Registrar nuevo usuario
   * POST /api/auth/register
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { username, email, password } = req.body;

      const result = await this.authService.register(username, email, password);

      res.status(201).json({
        success: true,
        message: 'Usuario registrado exitosamente',
        data: {
          user: result.user.toJSON(),
          token: result.token,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error en el registro';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Login de usuario
   * POST /api/auth/login
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      const result = await this.authService.login(email, password);

      res.status(200).json({
        success: true,
        message: 'Login exitoso',
        data: {
          user: result.user.toJSON(),
          token: result.token,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error en el login';
      res.status(401).json({
        success: false,
        message,
      });
    }
  }
}