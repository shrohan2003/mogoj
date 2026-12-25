import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { PAGES } from './pages'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Product } from './pages/Product'
import { Shop } from './pages/Shop'

export const App = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="shop" element={<Shop />} />
      <Route path="products/:slug" element={<Product />} />
      <Route path="contact" element={<Contact />} />
      {Object.entries(PAGES).map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
)
