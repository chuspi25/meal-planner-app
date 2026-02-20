import { Request, Response } from 'express';
import { ShoppingListService } from '../services/ShoppingListService';

/**
 * ShoppingListController
 * Maneja las peticiones HTTP relacionadas con listas de compra
 */
export class ShoppingListController {
  constructor(private shoppingListService: ShoppingListService) {}

  /**
   * Obtener todas las listas de compra del usuario autenticado
   * GET /api/shopping-lists
   */
  async getUserShoppingLists(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const lists = await this.shoppingListService.getUserShoppingLists(userId);

      res.status(200).json({
        success: true,
        data: lists.map((list) => list.toJSON()),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al obtener listas';
      res.status(500).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Obtener lista de compra por ID
   * GET /api/shopping-lists/:id
   */
  async getShoppingListById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const list = await this.shoppingListService.getShoppingListById(parseInt(id));

      if (!list) {
        res.status(404).json({
          success: false,
          message: 'Lista de compra no encontrada',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: list.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al obtener lista';
      res.status(500).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Generar lista de compra automáticamente desde un plan de comidas
   * POST /api/shopping-lists/generate/:mealPlanId
   * Esta es la funcionalidad PRINCIPAL de la app
   */
  async generateFromMealPlan(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { mealPlanId } = req.params;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const shoppingList = await this.shoppingListService.generateShoppingListFromMealPlan(parseInt(mealPlanId), userId);

      res.status(201).json({
        success: true,
        message: 'Lista de compra generada exitosamente',
        data: shoppingList.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al generar lista';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Crear lista de compra manual
   * POST /api/shopping-lists
   */
  async create(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { mealPlanId, items } = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const shoppingList = await this.shoppingListService.createShoppingList(userId, mealPlanId, items);

      res.status(201).json({
        success: true,
        message: 'Lista de compra creada exitosamente',
        data: shoppingList.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al crear lista';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Marcar item como comprado
   * PATCH /api/shopping-lists/:id/check/:ingredientId
   */
  async checkItem(req: Request, res: Response): Promise<void> {
    try {
      const { id, ingredientId } = req.params;

      await this.shoppingListService.checkItem(parseInt(id), parseInt(ingredientId));

      res.status(200).json({
        success: true,
        message: 'Item marcado como comprado',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al marcar item';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Desmarcar item (marcar como no comprado)
   * PATCH /api/shopping-lists/:id/uncheck/:ingredientId
   */
  async uncheckItem(req: Request, res: Response): Promise<void> {
    try {
      const { id, ingredientId } = req.params;

      await this.shoppingListService.uncheckItem(parseInt(id), parseInt(ingredientId));

      res.status(200).json({
        success: true,
        message: 'Item desmarcado',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al desmarcar item';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Eliminar lista de compra
   * DELETE /api/shopping-lists/:id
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

      const success = await this.shoppingListService.deleteShoppingList(parseInt(id), userId);

      if (!success) {
        res.status(404).json({
          success: false,
          message: 'Lista de compra no encontrada',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Lista de compra eliminada exitosamente',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al eliminar lista';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
}