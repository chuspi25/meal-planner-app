import { Recipe } from '../domain/Recipe';
import { RecipeRepository } from '../repositories/RecipeRepository';
import { IngredientRepository } from '../repositories/IngredientRepository';

/**
 * RecipeService
 * Gestiona toda la lógica de negocio relacionada con recetas
 */
export class RecipeService {
  constructor(
    private recipeRepository: RecipeRepository,
    private ingredientRepository: IngredientRepository
  ) {}

  /**
   * Obtener todas las recetas de un usuario
   */
  async getUserRecipes(userId: number): Promise<Recipe[]> {
    return this.recipeRepository.findByUserId(userId);
  }

  /**
   * Obtener receta por ID
   */
  async getRecipeById(id: number, userId: number): Promise<Recipe | null> {
    const recipe = await this.recipeRepository.findById(id);
    
    if (!recipe) {
      return null;
    }
    
    // Verificar que el usuario es el propietario
    if (recipe.userId !== userId) {
      throw new Error('No tienes permiso para ver esta receta');
    }
    
    return recipe;
  }

  /**
   * Crear nueva receta
   * @throws Error si los datos no son válidos
   */
  async createRecipe(
    userId: number,
    name: string,
    description: string,
    servings: number,
    preparationTime: number,
    ingredients: Array<{ ingredientId: number; quantity: number }>
  ): Promise<Recipe> {
    // Validar datos
    if (!name || name.trim().length === 0) {
      throw new Error('El nombre de la receta es requerido');
    }

    if (servings <= 0) {
      throw new Error('El número de porciones debe ser mayor a 0');
    }

    if (preparationTime <= 0) {
      throw new Error('El tiempo de preparación debe ser mayor a 0');
    }

    // Validar que los ingredientes existan
    for (const ingredient of ingredients) {
      const existingIngredient = await this.ingredientRepository.findById(ingredient.ingredientId);
      if (!existingIngredient) {
        throw new Error(`Ingrediente con ID ${ingredient.ingredientId} no existe`);
      }

      if (ingredient.quantity <= 0) {
        throw new Error('La cantidad de cada ingrediente debe ser mayor a 0');
      }
    }

    // Crear nueva receta
    const recipe = new Recipe(
      0,
      userId,
      name.trim(),
      description,
      servings,
      preparationTime,
      ingredients,
      new Date(),
      new Date()
    );

    if (!recipe.isValid()) {
      throw new Error('La receta contiene datos inválidos');
    }

    return this.recipeRepository.save(recipe);
  }

  /**
   * Actualizar receta
   */
  async updateRecipe(
    id: number,
    userId: number,
    name: string,
    description: string,
    servings: number,
    preparationTime: number
  ): Promise<Recipe> {
    // Obtener receta existente
    const recipe = await this.recipeRepository.findById(id);
    if (!recipe) {
      throw new Error('Receta no encontrada');
    }

    // Verificar que el usuario es el propietario
    if (recipe.userId !== userId) {
      throw new Error('No tienes permiso para actualizar esta receta');
    }

    // Validar datos
    if (!name || name.trim().length === 0) {
      throw new Error('El nombre de la receta es requerido');
    }

    if (servings <= 0) {
      throw new Error('El número de porciones debe ser mayor a 0');
    }

    if (preparationTime <= 0) {
      throw new Error('El tiempo de preparación debe ser mayor a 0');
    }

    // Actualizar
    recipe.name = name.trim();
    recipe.description = description;
    recipe.servings = servings;
    recipe.preparationTime = preparationTime;
    recipe.updatedAt = new Date();

    return this.recipeRepository.update(recipe);
  }

  /**
   * Eliminar receta
   */
  async deleteRecipe(id: number, userId: number): Promise<boolean> {
    // Verificar que el usuario es el propietario
    const recipe = await this.recipeRepository.findById(id);
    if (!recipe) {
      throw new Error('Receta no encontrada');
    }

    if (recipe.userId !== userId) {
      throw new Error('No tienes permiso para eliminar esta receta');
    }

    return this.recipeRepository.delete(id);
  }
}