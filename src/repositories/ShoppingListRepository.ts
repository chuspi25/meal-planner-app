import { Pool } from 'pg';
import { ShoppingList } from '../domain/ShoppingList';

/**
 * ShoppingListRepository
 * Gestiona todas las operaciones de base de datos relacionadas con listas de compra
 */
export class ShoppingListRepository {
  constructor(private db: Pool) {}

  /**
   * Obtener todas las listas de compra de un usuario
   */
  async findByUserId(userId: number): Promise<ShoppingList[]> {
    try {
      const result = await this.db.query(
        'SELECT * FROM shopping_lists WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );

      const lists: ShoppingList[] = [];

      for (const row of result.rows) {
        const list = await this.loadShoppingListWithItems(row.id, row.user_id, row.meal_plan_id, row.created_at, row.updated_at);
        if (list) lists.push(list);
      }

      return lists;
    } catch (error) {
      console.error('Error en findByUserId:', error);
      throw error;
    }
  }

  /**
   * Buscar lista de compra por ID
   */
  async findById(id: number): Promise<ShoppingList | null> {
    try {
      const result = await this.db.query('SELECT * FROM shopping_lists WHERE id = $1', [id]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return this.loadShoppingListWithItems(row.id, row.user_id, row.meal_plan_id, row.created_at, row.updated_at);
    } catch (error) {
      console.error('Error en findById:', error);
      throw error;
    }
  }

  /**
   * Auxiliar para cargar lista de compra con sus items
   */
  private async loadShoppingListWithItems(
    id: number,
    userId: number,
    mealPlanId: number | null,
    createdAt: string,
    updatedAt: string
  ): Promise<ShoppingList> {
    const itemsResult = await this.db.query(
      'SELECT ingredient_id, quantity, unit, is_checked FROM shopping_list_items WHERE shopping_list_id = $1',
      [id]
    );

    const items = itemsResult.rows.map((item) => ({
      ingredientId: item.ingredient_id,
      quantity: item.quantity,
      unit: item.unit,
      isChecked: item.is_checked,
    }));

    return new ShoppingList(id, userId, mealPlanId, items, new Date(createdAt), new Date(updatedAt));
  }

  /**
   * Guardar nueva lista de compra
   */
  async save(shoppingList: ShoppingList): Promise<ShoppingList> {
    try {
      const result = await this.db.query(
        'INSERT INTO shopping_lists (user_id, meal_plan_id) VALUES ($1, $2) RETURNING *',
        [shoppingList.userId, shoppingList.mealPlanId]
      );

      const row = result.rows[0];
      const newList = new ShoppingList(
        row.id,
        row.user_id,
        row.meal_plan_id,
        [],
        new Date(row.created_at),
        new Date(row.updated_at)
      );

      // Guardar items si existen
      if (shoppingList.items.length > 0) {
        for (const item of shoppingList.items) {
          await this.db.query(
            'INSERT INTO shopping_list_items (shopping_list_id, ingredient_id, quantity, unit, is_checked) VALUES ($1, $2, $3, $4, $5)',
            [newList.id, item.ingredientId, item.quantity, item.unit, item.isChecked]
          );
        }
        newList.items = shoppingList.items;
      }

      return newList;
    } catch (error) {
      console.error('Error en save:', error);
      throw error;
    }
  }

  /**
   * Actualizar item de lista de compra (marcar como comprado)
   */
  async updateItem(shoppingListId: number, ingredientId: number, isChecked: boolean): Promise<void> {
    try {
      await this.db.query(
        'UPDATE shopping_list_items SET is_checked = $1 WHERE shopping_list_id = $2 AND ingredient_id = $3',
        [isChecked, shoppingListId, ingredientId]
      );
    } catch (error) {
      console.error('Error en updateItem:', error);
      throw error;
    }
  }

  /**
   * Eliminar lista de compra
   */
  async delete(id: number): Promise<boolean> {
    try {
      const result = await this.db.query('DELETE FROM shopping_lists WHERE id = $1', [id]);
      return result.rowCount! > 0;
    } catch (error) {
      console.error('Error en delete:', error);
      throw error;
    }
  }
}