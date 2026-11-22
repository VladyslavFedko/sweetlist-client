import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { store } from './store';
import { router } from './router';
import { ThemeSync } from './providers/ThemeSync';
import { SessionBootstrap } from './providers/SessionBootstrap';
import { ToastProvider } from '@/shared/ui/Toast';

export function App() {
  return (
    <Provider store={store}>
      <SessionBootstrap>
        <ToastProvider>
          <ThemeSync />
          <RouterProvider router={router} />
        </ToastProvider>
      </SessionBootstrap>
    </Provider>
  );
}
