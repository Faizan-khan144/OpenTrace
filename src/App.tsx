import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppProvider } from './context/AppProvider'
import AppLayout from './layouts/AppLayout'
import HomePage from './pages/HomePage'
import ExplorePage from './pages/ExplorePage'
import CategoryPage from './pages/CategoryPage'
import ResourcePage from './pages/ResourcePage'
import AlternativesPage from './pages/AlternativesPage'
import FavoritesPage from './pages/FavoritesPage'
import CollectionsPage from './pages/CollectionsPage'
import RecentPage from './pages/RecentPage'
import SubmitPage from './pages/SubmitPage'
import AboutPage from './pages/AboutPage'
import NotFoundPage from './pages/NotFoundPage'

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/explore', element: <ExplorePage /> },
      { path: '/category/:categoryId', element: <CategoryPage /> },
      { path: '/resource/:id', element: <ResourcePage /> },
      { path: '/alternatives/:id', element: <AlternativesPage /> },
      { path: '/favorites', element: <FavoritesPage /> },
      { path: '/collections', element: <CollectionsPage /> },
      { path: '/recent', element: <RecentPage /> },
      { path: '/submit', element: <SubmitPage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return (
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  )
}

