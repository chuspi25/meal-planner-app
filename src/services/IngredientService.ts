import { Ingredient } from '../domain/Ingredient';
import { IngredientRepository } from '../repositories/IngredientRepository';

/**
 * IngredientService
 * Gestiona toda la lógica de negocio relacionada con ingredientes
 */
export class IngredientService {
  constructor(private ingredientRepository: IngredientRepository) {}

  /**
   * Obtener todos los ingredientes
   */
  async getAllIngredients(): Promise<Ingredient[]> {
    return this.ingredientRepository.findAll();
  }

  /**
   * Obtener ingrediente por ID
   */
  async getIngredientById(id: number): Promise<Ingredient | null> {
    return this.ingredientRepository.findById(id);
  }

  /**
   * Crear nuevo ingrediente
   * @throws Error si el nombre está vacío
   * @throws Error si el ingrediente ya existe
   */
  async createIngredient(name: string, unit: string = 'unidad'): Promise<Ingredient> {
    // Validar datos
    if (!name || name.trim().length === 0) {
      throw new Error('El nombre del ingrediente es requerido');
    }

    // Verificar si el ingrediente ya existe
    const existingIngredient = await this.ingredientRepository.findByName(name);
    if (existingIngredient) {
      throw new Error(`El ingrediente "${name}" ya existe`);
    }

    // Crear nuevo ingrediente
    const ingredient = new Ingredient(0, name.trim(), unit);
    return this.ingredientRepository.save(ingredient);
  }

  /**
   * Actualizar ingrediente
   */
  async updateIngredient(id: number, name: string, unit: string): Promise<Ingredient> {
    // Validar datos
    if (!name || name.trim().length === 0) {
      throw new Error('El nombre del ingrediente es requerido');
    }

    // Verificar que el ingrediente existe
    const ingredient = await this.ingredientRepository.findById(id);
    if (!ingredient) {
      throw new Error('Ingrediente no encontrado');
    }

    // Actualizar
    ingredient.name = name.trim();
    ingredient.unit = unit;
    return this.ingredientRepository.update(ingredient);
  }

  /**
   * Eliminar ingrediente
   */
  async deleteIngredient(id: number): Promise<boolean> {
    return this.ingredientRepository.delete(id);
  }
}