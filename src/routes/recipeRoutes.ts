import { Router } from 'express';
import { RecipeController } from '../controllers/RecipeController';
import { RecipeService } from '../services/RecipeService';
import { RecipeRepository } from '../repositories/RecipeRepository';
import { IngredientRepository } from '../repositories/IngredientRepository';
import { createAuthMiddleware } from '../middleware/authMiddleware';
import { AuthService } from '../AuthService';
import { UserRepository } from '../repositories/UserRepository';
import pool from '../database/connection';

/**
 * Rutas de Recetas
 * Nota: Todas las rutas de recetas requieren autenticación
 */
export function createRecipeRoutes(): Router {
  const router = Router();

  // Crear instancias (inyección de dependencias)
  const recipeRepository = new RecipeRepository(pool);
  const ingredientRepository = new IngredientRepository(pool);
  const recipeService = new RecipeService(recipeRepository, ingredientRepository);
  const recipeController = new RecipeController(recipeService);

  // Middleware de autenticación
  const userRepository = new UserRepository(pool);
  const authService = new AuthService(userRepository);
  const authMiddleware = createAuthMiddleware(authService);

  // Aplicar middleware de autenticación a todas las rutas
  router.use(authMiddleware);

  /**
   * GET /api/recipes
   * Obtener todas las recetas del usuario autenticado
   */
  router.get('/', (req, res) => recipeController.getUserRecipes(req, res));

  /**
   * GET /api/recipes/:id
   * Obtener receta por ID
   */
  router.get('/:id', (req, res) => recipeController.getRecipeById(req, res));

  /**
   * POST /api/recipes
   * Crear nueva receta
   * Body: { name, description, servings, preparationTime, ingredients }
   */
  router.post('/', (req, res) => recipeController.create(req, res));

  /**
   * PUT /api/recipes/:id
   * Actualizar receta
   * Body: { name, description, servings, preparationTime }
   */
  router.put('/:id', (req, res) => recipeController.update(req, res));

  /**
   * DELETE /api/recipes/:id
   * Eliminar receta
   */
  router.delete('/:id', (req, res) => recipeController.delete(req, res));

  return router;
}