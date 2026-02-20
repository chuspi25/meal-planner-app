import { MealPlan } from '../domain/MealPlan';
import { ShoppingList } from '../domain/ShoppingList';
import { MealPlanRepository } from '../repositories/MealPlanRepository';
import { RecipeRepository } from '../repositories/RecipeRepository';
import { ShoppingListRepository } from '../repositories/ShoppingListRepository';
import { IngredientRepository } from '../repositories/IngredientRepository';

/**
 * MealPlanService
 * Gestiona toda la lógica de negocio relacionada con planes de comidas
 */
export class MealPlanService {
  constructor(
    private mealPlanRepository: MealPlanRepository,
    private recipeRepository: RecipeRepository,
    private shoppingListRepository: ShoppingListRepository,
    private ingredientRepository: IngredientRepository
  ) {}

  /**
   * Obtener todos los planes de comidas de un usuario
   */
  async getUserMealPlans(userId: number): Promise<MealPlan[]> {
    return this.mealPlanRepository.findByUserId(userId);
  }

  /**
   * Obtener plan de comidas por ID
   */
  async getMealPlanById(id: number): Promise<MealPlan | null> {
    return this.mealPlanRepository.findById(id);
  }

  /**
   * Crear nuevo plan de comidas
   * @throws Error si los datos no son válidos
   */
  async createMealPlan(
    userId: number,
    name: string,
    startDate: Date,
    endDate: Date,
    meals: Array<{ recipeId: number; dayOfWeek: string; mealType: string }>
  ): Promise<MealPlan> {
    // Validar datos
    if (!name || name.trim().length === 0) {
      throw new Error('El nombre del plan es requerido');
    }

    if (startDate >= endDate) {
      throw new Error('La fecha de inicio debe ser anterior a la fecha de fin');
    }

    // Validar que las recetas existen
    for (const meal of meals) {
      const recipe = await this.recipeRepository.findById(meal.recipeId);
      if (!recipe) {
        throw new Error(`Receta con ID ${meal.recipeId} no existe`);
      }

      if (recipe.userId !== userId) {
        throw new Error(`No tienes permiso para usar la receta "${recipe.name}"`);
      }
    }

    // Crear nuevo plan
    const mealPlan = new MealPlan(0, userId, name.trim(), startDate, endDate, meals, new Date(), new Date());

    if (!mealPlan.isValid()) {
      throw new Error('El plan de comidas contiene datos inválidos');
    }

    return this.mealPlanRepository.save(mealPlan);
  }

  /**
   * Actualizar plan de comidas
   */
  async updateMealPlan(
    id: number,
    userId: number,
    name: string,
    startDate: Date,
    endDate: Date
  ): Promise<MealPlan> {
    // Obtener plan existente
    const mealPlan = await this.mealPlanRepository.findById(id);
    if (!mealPlan) {
      throw new Error('Plan de comidas no encontrado');
    }

    // Verificar que el usuario es el propietario
    if (mealPlan.userId !== userId) {
      throw new Error('No tienes permiso para actualizar este plan');
    }

    // Validar datos
    if (!name || name.trim().length === 0) {
      throw new Error('El nombre del plan es requerido');
    }

    if (startDate >= endDate) {
      throw new Error('La fecha de inicio debe ser anterior a la fecha de fin');
    }

    // Actualizar
    mealPlan.name = name.trim();
    mealPlan.startDate = startDate;
    mealPlan.endDate = endDate;
    mealPlan.updatedAt = new Date();

    return this.mealPlanRepository.update(mealPlan);
  }

  /**
   * Eliminar plan de comidas
   */
  async deleteMealPlan(id: number, userId: number): Promise<boolean> {
    // Verificar que el usuario es el propietario
    const mealPlan = await this.mealPlanRepository.findById(id);
    if (!mealPlan) {
      throw new Error('Plan de comidas no encontrado');
    }

    if (mealPlan.userId !== userId) {
      throw new Error('No tienes permiso para eliminar este plan');
    }

    return this.mealPlanRepository.delete(id);
  }
}