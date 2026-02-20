import { Router } from 'express';
import { MealPlanController } from '../controllers/MealPlanController';
import { MealPlanService } from '../services/MealPlanService';
import { MealPlanRepository } from '../repositories/MealPlanRepository';
import { RecipeRepository } from '../repositories/RecipeRepository';
import { ShoppingListRepository } from '../repositories/ShoppingListRepository';
import { IngredientRepository } from '../repositories/IngredientRepository';
import { createAuthMiddleware } from '../middleware/authMiddleware';
import { AuthService } from '../AuthService';
import { UserRepository } from '../repositories/UserRepository';
import pool from '../database/connection';

/**
 * Rutas de Planes de Comidas
 * Nota: Todas las rutas de planes requieren autenticación
 */
export function createMealPlanRoutes(): Router {
  const router = Router();

  // Crear instancias (inyección de dependencias)
  const mealPlanRepository = new MealPlanRepository(pool);
  const recipeRepository = new RecipeRepository(pool);
  const shoppingListRepository = new ShoppingListRepository(pool);
  const ingredientRepository = new IngredientRepository(pool);
  const mealPlanService = new MealPlanService(
    mealPlanRepository,
    recipeRepository,
    shoppingListRepository,
    ingredientRepository
  );
  const mealPlanController = new MealPlanController(mealPlanService);

  // Middleware de autenticación
  const userRepository = new UserRepository(pool);
  const authService = new AuthService(userRepository);
  const authMiddleware = createAuthMiddleware(authService);

  // Aplicar middleware de autenticación a todas las rutas
  router.use(authMiddleware);

  /**
   * GET /api/meal-plans
   * Obtener todos los planes del usuario autenticado
   */
  router.get('/', (req, res) => mealPlanController.getUserMealPlans(req, res));

  /**
   * GET /api/meal-plans/:id
   * Obtener plan de comidas por ID
   */
  router.get('/:id', (req, res) => mealPlanController.getMealPlanById(req, res));

  /**
   * POST /api/meal-plans
   * Crear nuevo plan de comidas
   * Body: { name, startDate, endDate, meals }
   * meals es un array de: { recipeId, dayOfWeek, mealType }
   */
  router.post('/', (req, res) => mealPlanController.create(req, res));

  /**
   * PUT /api/meal-plans/:id
   * Actualizar plan de comidas
   * Body: { name, startDate, endDate }
   */
  router.put('/:id', (req, res) => mealPlanController.update(req, res));

  /**
   * DELETE /api/meal-plans/:id
   * Eliminar plan de comidas
   */
  router.delete('/:id', (req, res) => mealPlanController.delete(req, res));

  return router;
}