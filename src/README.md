# 🍽️ Meal Planner App

Una aplicación **full-stack** para planificar comidas semanales y generar listas de compra automáticas.

## ✨ Características Principales

- ✅ **Autenticación segura** con JWT y bcrypt
- ✅ **Gestión de recetas** (crear, editar, eliminar)
- ✅ **Planificación semanal** de comidas
- ✅ **Generación automática de lista de compra** (consolida ingredientes)
- ✅ **Marcar items comprados** para un seguimiento
- ✅ **Arquitectura OOP** con separación de responsabilidades

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js** con TypeScript
- **Express.js** para el servidor HTTP
- **PostgreSQL** como base de datos
- **JWT** para autenticación
- **bcrypt** para hash de contraseñas
- **dotenv** para variables de entorno

### Arquitectura
- **Domain**: Entidades de negocio (User, Recipe, MealPlan, ShoppingList, Ingredient)
- **Repository**: Acceso a datos (CRUD operations)
- **Service**: Lógica de negocio y validaciones
- **Controller**: Manejo de peticiones HTTP
- **Routes**: Definición de endpoints
- **Middleware**: Autenticación con JWT

## 📋 Requisitos Previos

- Node.js (v16 o superior)
- npm o yarn
- PostgreSQL (v12 o superior)

## 🚀 Instalación y Setup

### Paso 1: Clonar el Repositorio

```bash
git clone https://github.com/chuspi25/meal-planner-app.git
cd meal-planner-app