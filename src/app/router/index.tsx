import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoginPage } from '@/pages/login';
import { RegisterPage } from '@/pages/register';
import { HomePage } from '@/pages/home';
import { ComingSoonPage } from '@/pages/coming-soon';
import { ProfilePage } from '@/pages/profile';
import { RecipesPage } from '@/pages/recipes';
import { RecipeCreatePage } from '@/pages/recipe-create';
import { RecipeEditPage } from '@/pages/recipe-edit';
import { RecipeDetailsPage } from '@/pages/recipe-details';
import { SharedRecipePage } from '@/pages/shared-recipe';
import { ShoppingPage } from '@/pages/shopping';
import { AppShell } from '@/widgets/app-shell';
import { GuestOnly, RequireAuth } from './guards';

export const router = createBrowserRouter([
  { path: '/r/:token', element: <SharedRecipePage /> },
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/shopping', element: <ShoppingPage /> },
          { path: '/recipes', element: <RecipesPage /> },
          { path: '/recipes/new', element: <RecipeCreatePage /> },
          { path: '/recipes/:id', element: <RecipeDetailsPage /> },
          { path: '/recipes/:id/edit', element: <RecipeEditPage /> },
          { path: '/community', element: <ComingSoonPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
