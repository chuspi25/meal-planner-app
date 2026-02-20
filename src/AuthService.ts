import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../domain/User';
import { UserRepository } from '../repositories/UserRepository';
import { config } from '../config/environment';

/**
 * AuthService
 * Gestiona toda la lógica de autenticación (registro, login, validaciones)
 */
export class AuthService {
  constructor(private userRepository: UserRepository) {}

  /**
   * Registrar nuevo usuario
   * @throws Error si el email ya está registrado
   * @throws Error si los datos no son válidos
   */
  async register(username: string, email: string, password: string): Promise<{ user: User; token: string }> {
    // Validar datos
    if (!username || !email || !password) {
      throw new Error('Username, email y password son requeridos');
    }

    if (password.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres');
    }

    // Validar email
    const user = new User(0, username, email, '', new Date());
    if (!user.isValidEmail()) {
      throw new Error('Email inválido');
    }

    // Verificar si el usuario ya existe
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('El email ya está registrado');
    }

    // Verificar si el username ya existe
    const existingUsername = await this.userRepository.findByUsername(username);
    if (existingUsername) {
      throw new Error('El username ya está registrado');
    }

    // Hash de la contraseña con bcrypt (10 saltRounds)
    const passwordHash = await bcrypt.hash(password, 10);

    // Crear nuevo usuario
    const newUser = new User(0, username, email, passwordHash, new Date());
    const savedUser = await this.userRepository.save(newUser);

    // Generar JWT token
    const token = this.generateToken(savedUser.id);

    return { user: savedUser, token };
  }

  /**
   * Login de usuario
   * @throws Error si las credenciales son inválidas
   */
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    // Validar datos
    if (!email || !password) {
      throw new Error('Email y password son requeridos');
    }

    // Buscar usuario por email
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Credenciales inválidas');
    }

    // Verificar contraseña con bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Credenciales inválidas');
    }

    // Generar JWT token
    const token = this.generateToken(user.id);

    return { user, token };
  }

  /**
   * Generar JWT token
   */
  private generateToken(userId: number): string {
    return jwt.sign({ userId }, config.jwt.secret, { expiresIn: '24h' });
  }

  /**
   * Verificar y decodificar JWT token
   */
  verifyToken(token: string): { userId: number } | null {
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as { userId: number };
      return decoded;
    } catch (error) {
      console.error('Error verificando token:', error);
      return null;
    }
  }
}