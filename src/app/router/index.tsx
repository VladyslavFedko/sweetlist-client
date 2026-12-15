import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoginPage } from '@/pages/login';
import { RegisterPage } from '@/pages/register';
import { HomePage } from '@/pages/home';
import { CommunityPage } from '@/pages/community';
import { PaymentCancelPage } from '@/pages/payment-cancel';
import { PaymentSuccessPage } from '@/pages/payment-success';
import { PaymentTestCheckoutPage } from '@/pages/payment-test-checkout';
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
      // The recipe editor has its own focused frame (no sidebar).
      { path: '/recipes/new', element: <RecipeCreatePage /> },
      { path: '/recipes/:id/edit', element: <RecipeEditPage /> },
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/shopping', element: <ShoppingPage /> },
          { path: '/recipes', element: <RecipesPage /> },
          { path: '/recipes/:id', element: <RecipeDetailsPage /> },
          { path: '/community', element: <CommunityPage /> },
          { path: '/profile', element: <ProfilePage /> },
          { path: '/payment/test-checkout', element: <PaymentTestCheckoutPage /> },
          { path: '/payment/success', element: <PaymentSuccessPage /> },
          { path: '/payment/cancel', element: <PaymentCancelPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
