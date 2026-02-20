import { Request, Response } from 'express';
import { RecipeService } from '../services/RecipeService';

/**
 * RecipeController
 * Maneja las peticiones HTTP relacionadas con recetas
 */
export class RecipeController {
  constructor(private recipeService: RecipeService) {}

  /**
   * Obtener todas las recetas del usuario autenticado
   * GET /api/recipes
   */
  async getUserRecipes(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const recipes = await this.recipeService.getUserRecipes(userId);

      res.status(200).json({
        success: true,
        data: recipes.map((recipe) => recipe.toJSON()),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al obtener recetas';
      res.status(500).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Obtener receta por ID
   * GET /api/recipes/:id
   */
  async getRecipeById(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { id } = req.params;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const recipeId = parseInt(id);
      if (isNaN(recipeId)) {
        res.status(400).json({
          success: false,
          message: 'ID de receta inválido',
        });
        return;
      }

      const recipe = await this.recipeService.getRecipeById(recipeId, userId);

      if (!recipe) {
        res.status(404).json({
          success: false,
          message: 'Receta no encontrada',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: recipe.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al obtener receta';
      const statusCode = message.includes('No tienes permiso') ? 403 : 500;
      res.status(statusCode).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Crear nueva receta
   * POST /api/recipes
   */
  async create(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { name, description, servings, preparationTime, ingredients } = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const recipe = await this.recipeService.createRecipe(userId, name, description, servings, preparationTime, ingredients);

      res.status(201).json({
        success: true,
        message: 'Receta creada exitosamente',
        data: recipe.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al crear receta';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Actualizar receta
   * PUT /api/recipes/:id
   */
  async update(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { id } = req.params;
      const { name, description, servings, preparationTime } = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const recipe = await this.recipeService.updateRecipe(parseInt(id), userId, name, description, servings, preparationTime);

      res.status(200).json({
        success: true,
        message: 'Receta actualizada exitosamente',
        data: recipe.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al actualizar receta';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Eliminar receta
   * DELETE /api/recipes/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { id } = req.params;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const success = await this.recipeService.deleteRecipe(parseInt(id), userId);

      if (!success) {
        res.status(404).json({
          success: false,
          message: 'Receta no encontrada',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Receta eliminada exitosamente',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al eliminar receta';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
}