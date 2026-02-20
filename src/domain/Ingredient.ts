/**
 * Entidad Ingrediente
 * Representa un ingrediente que se puede usar en recetas
 */
export class Ingredient {
  constructor(
    public id: number,
    public name: string,
    public unit: string = 'unidad',
    public createdAt: Date = new Date()
  ) {}

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      unit: this.unit,
      createdAt: this.createdAt,
    };
  }
}