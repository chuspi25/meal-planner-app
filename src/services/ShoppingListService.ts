import { ShoppingList } from '../domain/ShoppingList';
import { ShoppingListRepository } from '../repositories/ShoppingListRepository';
import { MealPlanRepository } from '../repositories/MealPlanRepository';
import { RecipeRepository } from '../repositories/RecipeRepository';
import { IngredientRepository } from '../repositories/IngredientRepository';

/**
 * ShoppingListService
 * Gestiona toda la lógica de negocio relacionada con listas de compra
 * Incluye la generación automática de listas basadas en planes de comidas
 */
export class ShoppingListService {
  constructor(
    private shoppingListRepository: ShoppingListRepository,
    private mealPlanRepository: MealPlanRepository,
    private recipeRepository: RecipeRepository,
    private ingredientRepository: IngredientRepository
  ) {}

  /**
   * Obtener todas las listas de compra de un usuario
   */
  async getUserShoppingLists(userId: number): Promise<ShoppingList[]> {
    return this.shoppingListRepository.findByUserId(userId);
  }

  /**
   * Obtener lista de compra por ID
   */
  async getShoppingListById(id: number): Promise<ShoppingList | null> {
    return this.shoppingListRepository.findById(id);
  }

  /**
   * Generar lista de compra automáticamente desde un plan de comidas
   * Esta es la función principal que genera la lista consolidando ingredientes
   */
  async generateShoppingListFromMealPlan(mealPlanId: number, userId: number): Promise<ShoppingList> {
    // Obtener el plan de comidas
    const mealPlan = await this.mealPlanRepository.findById(mealPlanId);
    if (!mealPlan) {
      throw new Error('Plan de comidas no encontrado');
    }

    // Verificar que el usuario es el propietario del plan
    if (mealPlan.userId !== userId) {
      throw new Error('No tienes permiso para generar una lista de este plan');
    }

    // Crear un mapa para consolidar ingredientes (suma cantidades)
    const ingredientMap = new Map<
      number,
      {
        ingredientId: number;
        quantity: number;
        unit: string;
      }
    >();

    // Iterar sobre cada comida del plan
    for (const meal of mealPlan.meals) {
      const recipe = await this.recipeRepository.findById(meal.recipeId);
      if (!recipe) continue;

      // Iterar sobre ingredientes de la receta
      for (const ingredient of recipe.ingredients) {
        const ingredientData = await this.ingredientRepository.findById(ingredient.ingredientId);
        if (!ingredientData) continue;

        // Si el ingrediente ya está en el mapa, sumar la cantidad
        if (ingredientMap.has(ingredient.ingredientId)) {
          const existing = ingredientMap.get(ingredient.ingredientId)!;
          existing.quantity += ingredient.quantity;
        } else {
          // Si no está, agregar al mapa
          ingredientMap.set(ingredient.ingredientId, {
            ingredientId: ingredient.ingredientId,
            quantity: ingredient.quantity,
            unit: ingredientData.unit,
          });
        }
      }
    }

    // Convertir mapa a array de items
    const items = Array.from(ingredientMap.values()).map((item) => ({
      ingredientId: item.ingredientId,
      quantity: item.quantity,
      unit: item.unit,
      isChecked: false,
    }));

    // Crear lista de compra
    const shoppingList = new ShoppingList(0, userId, mealPlanId, items, new Date(), new Date());

    // Guardar en base de datos
    return this.shoppingListRepository.save(shoppingList);
  }

  /**
   * Crear lista de compra manual
   */
  async createShoppingList(
    userId: number,
    mealPlanId: number | null,
    items: Array<{ ingredientId: number; quantity: number; unit: string }>
  ): Promise<ShoppingList> {
    // Validar que los ingredientes existen
    for (const item of items) {
      const ingredient = await this.ingredientRepository.findById(item.ingredientId);
      if (!ingredient) {
        throw new Error(`Ingrediente con ID ${item.ingredientId} no existe`);
      }
    }

    const itemsWithChecked = items.map((item) => ({
      ...item,
      isChecked: false,
    }));

    const shoppingList = new ShoppingList(0, userId, mealPlanId, itemsWithChecked, new Date(), new Date());

    return this.shoppingListRepository.save(shoppingList);
  }

  /**
   * Marcar item como comprado
   */
  async checkItem(shoppingListId: number, ingredientId: number): Promise<void> {
    const shoppingList = await this.shoppingListRepository.findById(shoppingListId);
    if (!shoppingList) {
      throw new Error('Lista de compra no encontrada');
    }

    shoppingList.checkItem(ingredientId);
    await this.shoppingListRepository.updateItem(shoppingListId, ingredientId, true);
  }

  /**
   * Desmarcar item (marcar como no comprado)
   */
  async uncheckItem(shoppingListId: number, ingredientId: number): Promise<void> {
    const shoppingList = await this.shoppingListRepository.findById(shoppingListId);
    if (!shoppingList) {
      throw new Error('Lista de compra no encontrada');
    }

    await this.shoppingListRepository.updateItem(shoppingListId, ingredientId, false);
  }

  /**
   * Eliminar lista de compra
   */
  async deleteShoppingList(id: number, userId: number): Promise<boolean> {
    const shoppingList = await this.shoppingListRepository.findById(id);
    if (!shoppingList) {
      throw new Error('Lista de compra no encontrada');
    }

    if (shoppingList.userId !== userId) {
      throw new Error('No tienes permiso para eliminar esta lista');
    }

    return this.shoppingListRepository.delete(id);
  }
}