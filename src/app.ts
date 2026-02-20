import express, { Express } from 'express';
import cors from 'cors';
import { createAuthRoutes } from './routes/authRoutes';
import { createIngredientRoutes } from './routes/ingredientRoutes';
import { createRecipeRoutes } from './routes/recipeRoutes';
import { createMealPlanRoutes } from './routes/mealPlanRoutes';
import { createShoppingListRoutes } from './routes/shoppingListRoutes';

/**
 * Crear y configurar la aplicación Express
 */
export function createApp(): Express {
  const app = express();

  // Middleware de parseo
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Middleware CORS (permitir peticiones desde el frontend)
  app.use(
    cors({
      origin: ['http://localhost:3000', 'http://localhost:5173'],
      credentials: true,
    })
  );

  // Rutas de la API
  app.use('/api/auth', createAuthRoutes());
  app.use('/api/ingredients', createIngredientRoutes());
  app.use('/api/recipes', createRecipeRoutes());
  app.use('/api/meal-plans', createMealPlanRoutes());
  app.use('/api/shopping-lists', createShoppingListRoutes());

  // Ruta raíz de bienvenida
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message: '🍽️ Bienvenido a Meal Planner API',
      version: '1.0.0',
      description: 'API para planificar comidas semanales y generar listas de compra automáticas',
      endpoints: {
        auth: '/api/auth',
        ingredients: '/api/ingredients',
        recipes: '/api/recipes',
        mealPlans: '/api/meal-plans',
        shoppingLists: '/api/shopping-lists',
      },
      documentation: 'Ver README.md para más información',
    });
  });

  // Middleware para rutas no encontradas
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: 'Ruta no encontrada',
      path: req.path,
    });
  });

  // Middleware para manejo de errores
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Error no controlado:', err);

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  });

  return app;
}