/**
 * Entidad Receta
 * Representa una receta con sus ingredientes
 */
export class Recipe {
  constructor(
    public id: number,
    public userId: number,
    public name: string,
    public description: string = '',
    public servings: number = 1,
    public preparationTime: number = 30,
    public ingredients: Array<{ ingredientId: number; quantity: number }> = [],
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date()
  ) {}

  /**
   * Validar que la receta tenga datos válidos
   */
  isValid(): boolean {
    return this.name.length > 0 && this.servings > 0 && this.preparationTime > 0;
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      name: this.name,
      description: this.description,
      servings: this.servings,
      preparationTime: this.preparationTime,
      ingredients: this.ingredients,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}