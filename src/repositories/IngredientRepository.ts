import { Pool } from 'pg';
import { Ingredient } from '../domain/Ingredient';

/**
 * IngredientRepository
 * Gestiona todas las operaciones de base de datos relacionadas con ingredientes
 */
export class IngredientRepository {
  constructor(private db: Pool) {}

  /**
   * Obtener todos los ingredientes
   */
  async findAll(): Promise<Ingredient[]> {
    try {
      const result = await this.db.query('SELECT * FROM ingredients ORDER BY name ASC');
      return result.rows.map(
        (row) => new Ingredient(row.id, row.name, row.unit, new Date(row.created_at))
      );
    } catch (error) {
      console.error('Error en findAll:', error);
      throw error;
    }
  }

  /**
   * Buscar ingrediente por ID
   */
  async findById(id: number): Promise<Ingredient | null> {
    try {
      const result = await this.db.query('SELECT * FROM ingredients WHERE id = $1', [id]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return new Ingredient(row.id, row.name, row.unit, new Date(row.created_at));
    } catch (error) {
      console.error('Error en findById:', error);
      throw error;
    }
  }

  /**
   * Buscar ingrediente por nombre
   */
  async findByName(name: string): Promise<Ingredient | null> {
    try {
      const result = await this.db.query('SELECT * FROM ingredients WHERE LOWER(name) = LOWER($1)', [name]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return new Ingredient(row.id, row.name, row.unit, new Date(row.created_at));
    } catch (error) {
      console.error('Error en findByName:', error);
      throw error;
    }
  }

  /**
   * Guardar nuevo ingrediente
   */
  async save(ingredient: Ingredient): Promise<Ingredient> {
    try {
      const result = await this.db.query(
        'INSERT INTO ingredients (name, unit) VALUES ($1, $2) RETURNING *',
        [ingredient.name, ingredient.unit]
      );

      const row = result.rows[0];
      return new Ingredient(row.id, row.name, row.unit, new Date(row.created_at));
    } catch (error) {
      console.error('Error en save:', error);
      throw error;
    }
  }

  /**
   * Actualizar ingrediente
   */
  async update(ingredient: Ingredient): Promise<Ingredient> {
    try {
      const result = await this.db.query(
        'UPDATE ingredients SET name = $1, unit = $2 WHERE id = $3 RETURNING *',
        [ingredient.name, ingredient.unit, ingredient.id]
      );

      const row = result.rows[0];
      return new Ingredient(row.id, row.name, row.unit, new Date(row.created_at));
    } catch (error) {
      console.error('Error en update:', error);
      throw error;
    }
  }

  /**
   * Eliminar ingrediente
   */
  async delete(id: number): Promise<boolean> {
    try {
      const result = await this.db.query('DELETE FROM ingredients WHERE id = $1', [id]);
      return result.rowCount! > 0;
    } catch (error) {
      console.error('Error en delete:', error);
      throw error;
    }
  }
}