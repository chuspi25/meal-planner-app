import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../AuthService';

/**
 * Middleware de Autenticación
 * Verifica que el token JWT sea válido antes de acceder a rutas protegidas
 */
export function createAuthMiddleware(authService: AuthService) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Obtener el token del header Authorization
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
          success: false,
          message: 'Token no proporcionado o formato inválido',
        });
        return;
      }

      // Extraer el token (formato: "Bearer <token>")
      const token = authHeader.substring(7);

      // Verificar y decodificar el token
      const decoded = authService.verifyToken(token);

      if (!decoded) {
        res.status(401).json({
          success: false,
          message: 'Token inválido o expirado',
        });
        return;
      }

      // Guardar el userId en la request para usarlo en los controladores
      (req as any).userId = decoded.userId;

      next();
    } catch (error) {
      console.error('Error en autenticación:', error);
      res.status(500).json({
        success: false,
        message: 'Error en la autenticación',
      });
    }
  };
}