import { Request, Response } from 'express';
import { MealPlanService } from '../services/MealPlanService';

/**
 * MealPlanController
 * Maneja las peticiones HTTP relacionadas con planes de comidas
 */
export class MealPlanController {
  constructor(private mealPlanService: MealPlanService) {}

  /**
   * Obtener todos los planes del usuario autenticado
   * GET /api/meal-plans
   */
  async getUserMealPlans(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const mealPlans = await this.mealPlanService.getUserMealPlans(userId);

      res.status(200).json({
        success: true,
        data: mealPlans.map((plan) => plan.toJSON()),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al obtener planes';
      res.status(500).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Obtener plan de comidas por ID
   * GET /api/meal-plans/:id
   */
  async getMealPlanById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const mealPlan = await this.mealPlanService.getMealPlanById(parseInt(id));

      if (!mealPlan) {
        res.status(404).json({
          success: false,
          message: 'Plan de comidas no encontrado',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: mealPlan.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al obtener plan';
      res.status(500).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Crear nuevo plan de comidas
   * POST /api/meal-plans
   */
  async create(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { name, startDate, endDate, meals } = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const mealPlan = await this.mealPlanService.createMealPlan(userId, name, new Date(startDate), new Date(endDate), meals);

      res.status(201).json({
        success: true,
        message: 'Plan de comidas creado exitosamente',
        data: mealPlan.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al crear plan';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Actualizar plan de comidas
   * PUT /api/meal-plans/:id
   */
  async update(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { id } = req.params;
      const { name, startDate, endDate } = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Usuario no autenticado',
        });
        return;
      }

      const mealPlan = await this.mealPlanService.updateMealPlan(parseInt(id), userId, name, new Date(startDate), new Date(endDate));

      res.status(200).json({
        success: true,
        message: 'Plan de comidas actualizado exitosamente',
        data: mealPlan.toJSON(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al actualizar plan';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * Eliminar plan de comidas
   * DELETE /api/meal-plans/:id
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

      const success = await this.mealPlanService.deleteMealPlan(parseInt(id), userId);

      if (!success) {
        res.status(404).json({
          success: false,
          message: 'Plan de comidas no encontrado',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Plan de comidas eliminado exitosamente',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al eliminar plan';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
}