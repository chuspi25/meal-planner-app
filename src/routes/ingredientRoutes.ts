import { Router } from 'express';
import { IngredientController } from '../controllers/IngredientController';
import { IngredientService } from '../services/IngredientService';
import { IngredientRepository } from '../repositories/IngredientRepository';
import { createAuthMiddleware } from '../middleware/authMiddleware';
import { AuthService } from '../AuthService';
import { UserRepository } from '../repositories/UserRepository';
import pool from '../database/connection';

/**
 * Rutas de Ingredientes
 * Nota: Los ingredientes son públicos (no requieren autenticación)
 */
export function createIngredientRoutes(): Router {
  const router = Router();

  // Crear instancias (inyección de dependencias)
  const ingredientRepository = new IngredientRepository(pool);
  const ingredientService = new IngredientService(ingredientRepository);
  const ingredientController = new IngredientController(ingredientService);

  // Middleware de autenticación para rutas protegidas
  const userRepository = new UserRepository(pool);
  const authService = new AuthService(userRepository);
  const authMiddleware = createAuthMiddleware(authService);

  /**
   * GET /api/ingredients
   * Obtener todos los ingredientes (público)
   */
  router.get('/', (req, res) => ingredientController.getAll(req, res));

  /**
   * GET /api/ingredients/:id
   * Obtener ingrediente por ID (público)
   */
  router.get('/:id', (req, res) => ingredientController.getById(req, res));

  /**
   * POST /api/ingredients
   * Crear nuevo ingrediente (requiere autenticación - para admin)
   */
  router.post('/', authMiddleware, (req, res) => ingredientController.create(req, res));

  /**
   * PUT /api/ingredients/:id
   * Actualizar ingrediente (requiere autenticación - para admin)
   */
  router.put('/:id', authMiddleware, (req, res) => ingredientController.update(req, res));

  /**
   * DELETE /api/ingredients/:id
   * Eliminar ingrediente (requiere autenticación - para admin)
   */
  router.delete('/:id', authMiddleware, (req, res) => ingredientController.delete(req, res));

  return router;
}