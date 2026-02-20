import { Pool } from 'pg';
import { Recipe } from '../domain/Recipe';

/**
 * RecipeRepository
 * Gestiona todas las operaciones de base de datos relacionadas con recetas
 */
export class RecipeRepository {
  constructor(private db: Pool) {}

  /**
   * Obtener todas las recetas de un usuario
   */
  async findByUserId(userId: number): Promise<Recipe[]> {
    try {
      const result = await this.db.query('SELECT * FROM recipes WHERE user_id = $1 ORDER BY created_at DESC', [userId]);

      return result.rows.map((row) =>
        new Recipe(row.id, row.user_id, row.name, row.description, row.servings, row.preparation_time, [], new Date(row.created_at), new Date(row.updated_at))
      );
    } catch (error) {
      console.error('Error en findByUserId:', error);
      throw error;
    }
  }

  /**
   * Buscar receta por ID
   */
  async findById(id: number): Promise<Recipe | null> {
    try {
      const result = await this.db.query('SELECT * FROM recipes WHERE id = $1', [id]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];

      // Obtener ingredientes de la receta
      const ingredientsResult = await this.db.query(
        'SELECT ingredient_id, quantity FROM recipe_ingredients WHERE recipe_id = $1',
        [id]
      );

      const ingredients = ingredientsResult.rows.map((ing) => ({
        ingredientId: ing.ingredient_id,
        quantity: ing.quantity,
      }));

      return new Recipe(
        row.id,
        row.user_id,
        row.name,
        row.description,
        row.servings,
        row.preparation_time,
        ingredients,
        new Date(row.created_at),
        new Date(row.updated_at)
      );
    } catch (error) {
      console.error('Error en findById:', error);
      throw error;
    }
  }

  /**
   * Guardar nueva receta
   */
  async save(recipe: Recipe): Promise<Recipe> {
    try {
      const result = await this.db.query(
        'INSERT INTO recipes (user_id, name, description, servings, preparation_time) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [recipe.userId, recipe.name, recipe.description, recipe.servings, recipe.preparationTime]
      );

      const row = result.rows[0];
      const newRecipe = new Recipe(
        row.id,
        row.user_id,
        row.name,
        row.description,
        row.servings,
        row.preparation_time,
        [],
        new Date(row.created_at),
        new Date(row.updated_at)
      );

      // Guardar ingredientes si existen
      if (recipe.ingredients.length > 0) {
        for (const ingredient of recipe.ingredients) {
          await this.db.query(
            'INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity) VALUES ($1, $2, $3)',
            [newRecipe.id, ingredient.ingredientId, ingredient.quantity]
          );
        }
        newRecipe.ingredients = recipe.ingredients;
      }

      return newRecipe;
    } catch (error) {
      console.error('Error en save:', error);
      throw error;
    }
  }

  /**
   * Actualizar receta
   */
  async update(recipe: Recipe): Promise<Recipe> {
    try {
      const result = await this.db.query(
        'UPDATE recipes SET name = $1, description = $2, servings = $3, preparation_time = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING *',
        [recipe.name, recipe.description, recipe.servings, recipe.preparationTime, recipe.id]
      );

      const row = result.rows[0];
      return new Recipe(
        row.id,
        row.user_id,
        row.name,
        row.description,
        row.servings,
        row.preparation_time,
        recipe.ingredients,
        new Date(row.created_at),
        new Date(row.updated_at)
      );
    } catch (error) {
      console.error('Error en update:', error);
      throw error;
    }
  }

  /**
   * Eliminar receta
   */
  async delete(id: number): Promise<boolean> {
    try {
      const result = await this.db.query('DELETE FROM recipes WHERE id = $1', [id]);
      return result.rowCount! > 0;
    } catch (error) {
      console.error('Error en delete:', error);
      throw error;
    }
  }
}