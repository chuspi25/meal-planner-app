import { Pool } from 'pg';
import { User } from '../domain/User';

/**
 * UserRepository
 * Gestiona todas las operaciones de base de datos relacionadas con usuarios
 */
export class UserRepository {
  constructor(private db: Pool) {}

  /**
   * Buscar usuario por email
   */
  async findByEmail(email: string): Promise<User | null> {
    try {
      const result = await this.db.query('SELECT * FROM users WHERE email = $1', [email]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return new User(row.id, row.username, row.email, row.password_hash, new Date(row.created_at));
    } catch (error) {
      console.error('Error en findByEmail:', error);
      throw error;
    }
  }

  /**
   * Buscar usuario por username
   */
  async findByUsername(username: string): Promise<User | null> {
    try {
      const result = await this.db.query('SELECT * FROM users WHERE username = $1', [username]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return new User(row.id, row.username, row.email, row.password_hash, new Date(row.created_at));
    } catch (error) {
      console.error('Error en findByUsername:', error);
      throw error;
    }
  }

  /**
   * Buscar usuario por ID
   */
  async findById(id: number): Promise<User | null> {
    try {
      const result = await this.db.query('SELECT * FROM users WHERE id = $1', [id]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return new User(row.id, row.username, row.email, row.password_hash, new Date(row.created_at));
    } catch (error) {
      console.error('Error en findById:', error);
      throw error;
    }
  }

  /**
   * Guardar nuevo usuario
   */
  async save(user: User): Promise<User> {
    try {
      const result = await this.db.query(
        'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING *',
        [user.username, user.email, user.passwordHash]
      );

      const row = result.rows[0];
      return new User(row.id, row.username, row.email, row.password_hash, new Date(row.created_at));
    } catch (error) {
      console.error('Error en save:', error);
      throw error;
    }
  }

  /**
   * Actualizar usuario
   */
  async update(user: User): Promise<User> {
    try {
      const result = await this.db.query(
        'UPDATE users SET username = $1, email = $2, password_hash = $3 WHERE id = $4 RETURNING *',
        [user.username, user.email, user.passwordHash, user.id]
      );

      const row = result.rows[0];
      return new User(row.id, row.username, row.email, row.password_hash, new Date(row.created_at));
    } catch (error) {
      console.error('Error en update:', error);
      throw error;
    }
  }

  /**
   * Eliminar usuario
   */
  async delete(id: number): Promise<boolean> {
    try {
      const result = await this.db.query('DELETE FROM users WHERE id = $1', [id]);
      return result.rowCount! > 0;
    } catch (error) {
      console.error('Error en delete:', error);
      throw error;
    }
  }
}