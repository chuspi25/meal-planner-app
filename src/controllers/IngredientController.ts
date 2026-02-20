import { Request, Response } from 'express';
import { IngredientService } from '../services/IngredientService';

/**
 * IngredientController
 * Maneja las peticiones HTTP relacionadas con ingredientes
 */
export class IngredientController {
  constructor(private ingredientService: IngredientService) {}

  /**
   * Obtener todos los ingredientes
   * GET /api/ingredients
   */
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const ingredients = await this.ingredientService.getAllIngredients();

      res.status(200).json({
        success: true,
        data: ingredients.map((ing) => ing.toJSON()),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al obtener ingredientes';
      res.status(500).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Obtener ingrediente por ID
   * GET /api/ingredients/:id
   */
  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const ingredient = await this.ingredientService.getIngredientById(parseInt(id));

      if (!ingredient) {
        res.status(404).json({
          success: false,
          message: 'Ingrediente no encontrado',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: ingredient.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al obtener ingrediente';
      res.status(500).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Crear nuevo ingrediente
   * POST /api/ingredients
   */
  async create(req: Request, res: Response): Promise<void> {
    try {
      const { name, unit } = req.body;

      const ingredient = await this.ingredientService.createIngredient(name, unit);

      res.status(201).json({
        success: true,
        message: 'Ingrediente creado exitosamente',
        data: ingredient.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al crear ingrediente';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Actualizar ingrediente
   * PUT /api/ingredients/:id
   */
  async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, unit } = req.body;

      const ingredient = await this.ingredientService.updateIngredient(parseInt(id), name, unit);

      res.status(200).json({
        success: true,
        message: 'Ingrediente actualizado exitosamente',
        data: ingredient.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al actualizar ingrediente';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Eliminar ingrediente
   * DELETE /api/ingredients/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const success = await this.ingredientService.deleteIngredient(parseInt(id));

      if (!success) {
        res.status(404).json({
          success: false,
          message: 'Ingrediente no encontrado',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Ingrediente eliminado exitosamente',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al eliminar ingrediente';
      res.status(500).json({
        success: false,
        message,
      });
    }
  }
}