/**
 * Entidad Lista de Compra
 * Representa una lista de compra generada automáticamente
 */
export class ShoppingList {
  constructor(
    public id: number,
    public userId: number,
    public mealPlanId: number | null,
    public items: Array<{ ingredientId: number; quantity: number; unit: string; isChecked: boolean }> = [],
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date()
  ) {}

  /**
   * Marcar item como comprado
   */
  checkItem(itemId: number): void {
    const item = this.items.find((i) => i.ingredientId === itemId);
    if (item) {
      item.isChecked = true;
    }
  }

  /**
   * Obtener cantidad de items no comprados
   */
  getUncheckedItemsCount(): number {
    return this.items.filter((i) => !i.isChecked).length;
  }

  /**
   * Obtener cantidad de items comprados
   */
  getCheckedItemsCount(): number {
    return this.items.filter((i) => i.isChecked).length;
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      mealPlanId: this.mealPlanId,
      items: this.items,
      uncheckedCount: this.getUncheckedItemsCount(),
      checkedCount: this.getCheckedItemsCount(),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}