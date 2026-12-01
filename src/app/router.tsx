import { createBrowserRouter } from 'react-router';
import { AdminLayout } from './layouts/AdminLayout';
import { AppCrash, AppLoading } from './layouts/AppShellStates';
import { guestsOnly, requireAudience, requireStaff } from './layouts/guards';
import { RootLayout } from './layouts/RootLayout';
import { rootLoader, rootShouldRevalidate } from './layouts/rootLoader';
import { comingSoonRoutes } from './routes/comingSoonRoutes';
import { NotFoundPage } from './routes/NotFoundPage';
import { RouteError } from './routes/RouteError';
import { settingsRoute } from './routes/settings/settingsRoute';

export const router = createBrowserRouter([
  {
    // The interface language and its messages, toasts. Shown while messages load the first time.
    loader: rootLoader,
    shouldRevalidate: rootShouldRevalidate,
    Component: RootLayout,
    ErrorBoundary: AppCrash,
    HydrateFallback: AppLoading,
    children: [
      {
        path: 'connexion',
        loader: guestsOnly,
        ErrorBoundary: RouteError,
        lazy: { Component: async () => (await import('./routes/login/LoginPage')).LoginPage },
      },
      {
        // Sidebar and session check around every signed-in page.
        loader: requireStaff,
        Component: AdminLayout,
        children: [
          {
            // Pathless, so page errors render inside the layout.
            ErrorBoundary: RouteError,
            children: [
              {
                index: true,
                lazy: {
                  Component: async () =>
                    (await import('./routes/dashboard/DashboardPage')).DashboardPage,
                },
              },
              {
                path: 'commandes',
                lazy: { Component: async () => (await import('./routes/OrdersPage')).OrdersPage },
              },
              {
                path: 'produits',
                lazy: {
                  Component: async () =>
                    (await import('./routes/products/ProductsPage')).ProductsPage,
                },
              },
              {
                path: 'produits/nouveau',
                lazy: {
                  Component: async () =>
                    (await import('./routes/products/NewProductPage')).NewProductPage,
                },
              },
              {
                path: 'produits/:productId',
                lazy: {
                  Component: async () =>
                    (await import('./routes/products/ProductPage')).ProductPage,
                },
              },
              {
                path: 'stock',
                lazy: {
                  Component: async () => (await import('./routes/StockPage')).StockPage,
                },
              },
              {
                path: 'retours',
                lazy: {
                  Component: async () => (await import('./routes/ReturnsPage')).ReturnsPage,
                },
              },
              {
                // The shop team's screens: not for a supplier's account.
                loader: requireAudience('admin', 'staff'),
                children: [
                  {
                    path: 'produits/categories',
                    lazy: {
                      Component: async () =>
                        (await import('./routes/products/CategoriesPage')).CategoriesPage,
                    },
                  },
                  {
                    path: 'produits/marques',
                    lazy: {
                      Component: async () =>
                        (await import('./routes/products/BrandsPage')).BrandsPage,
                    },
                  },
                  {
                    path: 'produits/ages',
                    lazy: {
                      Component: async () => (await import('./routes/products/AgesPage')).AgesPage,
                    },
                  },
                  {
                    path: 'clients',
                    lazy: {
                      Component: async () => (await import('./routes/CustomersPage')).CustomersPage,
                    },
                  },
                  {
                    path: 'codes-promo',
                    lazy: {
                      Component: async () =>
                        (await import('./routes/PromoCodesPage')).PromoCodesPage,
                    },
                  },
                  {
                    path: 'fournisseurs',
                    lazy: {
                      Component: async () => (await import('@/features/suppliers')).SuppliersPage,
                    },
                  },
                  ...comingSoonRoutes.staff,
                ],
              },
              {
                // Admins see every account; a supplier sees its own supplier's.
                loader: requireAudience('admin', 'supplier'),
                children: [
                  {
                    path: 'utilisateurs',
                    lazy: { Component: async () => (await import('@/features/users')).UsersPage },
                  },
                ],
              },
              { loader: requireAudience('admin'), children: [settingsRoute] },
              { path: '*', Component: NotFoundPage },
            ],
          },
        ],
      },
    ],
  },
]);
