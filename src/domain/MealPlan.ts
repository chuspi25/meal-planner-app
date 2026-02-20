/**
 * Entidad Plan de Comidas
 * Representa un plan de comidas para una semana
 */
export class MealPlan {
  constructor(
    public id: number,
    public userId: number,
    public name: string,
    public startDate: Date,
    public endDate: Date,
    public meals: Array<{ recipeId: number; dayOfWeek: string; mealType: string }> = [],
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date()
  ) {}

  /**
   * Obtener cantidad de días en el plan
   */
  getDurationDays(): number {
    const timeDiff = this.endDate.getTime() - this.startDate.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }

  /**
   * Validar que el plan tenga fechas válidas
   */
  isValid(): boolean {
    return this.name.length > 0 && this.startDate < this.endDate;
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      name: this.name,
      startDate: this.startDate,
      endDate: this.endDate,
      meals: this.meals,
      durationDays: this.getDurationDays(),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}