/**
 * Entidad Usuario
 * Representa un usuario del sistema
 */
export class User {
  constructor(
    public id: number,
    public username: string,
    public email: string,
    public passwordHash: string,
    public createdAt: Date
  ) {}

  /**
   * Validar formato de email
   */
  isValidEmail(): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(this.email);
  }

  /**
   * Obtener representación del usuario sin la contraseña
   */
  toJSON() {
    return {
      id: this.id,
      username: this.username,
      email: this.email,
      createdAt: this.createdAt,
    };
  }
}