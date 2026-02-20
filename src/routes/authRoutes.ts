import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { AuthService } from '../AuthService';
import { UserRepository } from '../repositories/UserRepository';
import pool from '../database/connection';

/**
 * Rutas de Autenticación
 */
export function createAuthRoutes(): Router {
  const router = Router();

  // Crear instancias (inyección de dependencias)
  const userRepository = new UserRepository(pool);
  const authService = new AuthService(userRepository);
  const authController = new AuthController(authService);

  /**
   * POST /api/auth/register
   * Registrar nuevo usuario
   * Body: { username, email, password }
   */
  router.post('/register', (req, res) => authController.register(req, res));

  /**
   * POST /api/auth/login
   * Login de usuario
   * Body: { email, password }
   */
  router.post('/login', (req, res) => authController.login(req, res));

  return router;
}