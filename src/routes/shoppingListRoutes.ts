import { Router } from 'express';
import { ShoppingListController } from '../controllers/ShoppingListController';
import { ShoppingListService } from '../services/ShoppingListService';
import { ShoppingListRepository } from '../repositories/ShoppingListRepository';
import { MealPlanRepository } from '../repositories/MealPlanRepository';
import { RecipeRepository } from '../repositories/RecipeRepository';
import { IngredientRepository } from '../repositories/IngredientRepository';
import { createAuthMiddleware } from '../middleware/authMiddleware';
import { AuthService } from '../AuthService';
import { UserRepository } from '../repositories/UserRepository';
import pool from '../database/connection';

/**
 * Rutas de Listas de Compra
 * Nota: Todas las rutas requieren autenticación
 * FUNCIONALIDAD PRINCIPAL: Generar lista de compra automáticamente
 */
export function createShoppingListRoutes(): Router {
  const router = Router();

  // Crear instancias (inyección de dependencias)
  const shoppingListRepository = new ShoppingListRepository(pool);
  const mealPlanRepository = new MealPlanRepository(pool);
  const recipeRepository = new RecipeRepository(pool);
  const ingredientRepository = new IngredientRepository(pool);
  const shoppingListService = new ShoppingListService(
    shoppingListRepository,
    mealPlanRepository,
    recipeRepository,
    ingredientRepository
  );
  const shoppingListController = new ShoppingListController(shoppingListService);

  // Middleware de autenticación
  const userRepository = new UserRepository(pool);
  const authService = new AuthService(userRepository);
  const authMiddleware = createAuthMiddleware(authService);

  // Aplicar middleware de autenticación a todas las rutas
  router.use(authMiddleware);

  /**
   * GET /api/shopping-lists
   * Obtener todas las listas de compra del usuario autenticado
   */
  router.get('/', (req, res) => shoppingListController.getUserShoppingLists(req, res));

  /**
   * GET /api/shopping-lists/:id
   * Obtener lista de compra por ID
   */
  router.get('/:id', (req, res) => shoppingListController.getShoppingListById(req, res));

  /**
   * POST /api/shopping-lists/generate/:mealPlanId
   * FUNCIONALIDAD PRINCIPAL: Generar lista de compra automáticamente desde un plan
   * Consolida todos los ingredientes de las recetas del plan
   * Suma las cantidades automáticamente
   */
  router.post('/generate/:mealPlanId', (req, res) => shoppingListController.generateFromMealPlan(req, res));

  /**
   * POST /api/shopping-lists
   * Crear lista de compra manual
   * Body: { mealPlanId (opcional), items }
   * items es un array de: { ingredientId, quantity, unit }
   */
  router.post('/', (req, res) => shoppingListController.create(req, res));

  /**
   * PATCH /api/shopping-lists/:id/check/:ingredientId
   * Marcar item como comprado
   */
  router.patch('/:id/check/:ingredientId', (req, res) => shoppingListController.checkItem(req, res));

  /**
   * PATCH /api/shopping-lists/:id/uncheck/:ingredientId
   * Desmarcar item (marcar como no comprado)
   */
  router.patch('/:id/uncheck/:ingredientId', (req, res) => shoppingListController.uncheckItem(req, res));

  /**
   * DELETE /api/shopping-lists/:id
   * Eliminar lista de compra
   */
  router.delete('/:id', (req, res) => shoppingListController.delete(req, res));

  return router;
}