import { Pool } from 'pg';
import { MealPlan } from '../domain/MealPlan';

/**
 * MealPlanRepository
 * Gestiona todas las operaciones de base de datos relacionadas con planes de comidas
 */
export class MealPlanRepository {
  constructor(private db: Pool) {}

  /**
   * Obtener todos los planes de comidas de un usuario
   */
  async findByUserId(userId: number): Promise<MealPlan[]> {
    try {
      const result = await this.db.query(
        'SELECT * FROM meal_plans WHERE user_id = $1 ORDER BY start_date DESC',
        [userId]
      );

      return result.rows.map((row) =>
        new MealPlan(row.id, row.user_id, row.name, new Date(row.start_date), new Date(row.end_date), [], new Date(row.created_at), new Date(row.updated_at))
      );
    } catch (error) {
      console.error('Error en findByUserId:', error);
      throw error;
    }
  }

  /**
   * Buscar plan de comidas por ID
   */
  async findById(id: number): Promise<MealPlan | null> {
    try {
      const result = await this.db.query('SELECT * FROM meal_plans WHERE id = $1', [id]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];

      // Obtener comidas del plan
      const mealsResult = await this.db.query(
        'SELECT recipe_id, day_of_week, meal_type FROM plan_meals WHERE meal_plan_id = $1',
        [id]
      );

      const meals = mealsResult.rows.map((meal) => ({
        recipeId: meal.recipe_id,
        dayOfWeek: meal.day_of_week,
        mealType: meal.meal_type,
      }));

      return new MealPlan(
        row.id,
        row.user_id,
        row.name,
        new Date(row.start_date),
        new Date(row.end_date),
        meals,
        new Date(row.created_at),
        new Date(row.updated_at)
      );
    } catch (error) {
      console.error('Error en findById:', error);
      throw error;
    }
  }

  /**
   * Guardar nuevo plan de comidas
   */
  async save(mealPlan: MealPlan): Promise<MealPlan> {
    try {
      const result = await this.db.query(
        'INSERT INTO meal_plans (user_id, name, start_date, end_date) VALUES ($1, $2, $3, $4) RETURNING *',
        [mealPlan.userId, mealPlan.name, mealPlan.startDate, mealPlan.endDate]
      );

      const row = result.rows[0];
      const newPlan = new MealPlan(
        row.id,
        row.user_id,
        row.name,
        new Date(row.start_date),
        new Date(row.end_date),
        [],
        new Date(row.created_at),
        new Date(row.updated_at)
      );

      // Guardar comidas si existen
      if (mealPlan.meals.length > 0) {
        for (const meal of mealPlan.meals) {
          await this.db.query(
            'INSERT INTO plan_meals (meal_plan_id, recipe_id, day_of_week, meal_type) VALUES ($1, $2, $3, $4)',
            [newPlan.id, meal.recipeId, meal.dayOfWeek, meal.mealType]
          );
        }
        newPlan.meals = mealPlan.meals;
      }

      return newPlan;
    } catch (error) {
      console.error('Error en save:', error);
      throw error;
    }
  }

  /**
   * Actualizar plan de comidas
   */
  async update(mealPlan: MealPlan): Promise<MealPlan> {
    try {
      const result = await this.db.query(
        'UPDATE meal_plans SET name = $1, start_date = $2, end_date = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
        [mealPlan.name, mealPlan.startDate, mealPlan.endDate, mealPlan.id]
      );

      const row = result.rows[0];
      return new MealPlan(
        row.id,
        row.user_id,
        row.name,
        new Date(row.start_date),
        new Date(row.end_date),
        mealPlan.meals,
        new Date(row.created_at),
        new Date(row.updated_at)
      );
    } catch (error) {
      console.error('Error en update:', error);
      throw error;
    }
  }

  /**
   * Eliminar plan de comidas
   */
  async delete(id: number): Promise<boolean> {
    try {
      const result = await this.db.query('DELETE FROM meal_plans WHERE id = $1', [id]);
      return result.rowCount! > 0;
    } catch (error) {
      console.error('Error en delete:', error);
      throw error;
    }
  }
}