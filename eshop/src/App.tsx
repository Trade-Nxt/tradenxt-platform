import { useEffect, useState } from 'react'
import { CartProvider } from './cart/CartContext'
import { DeliveryLocationProvider } from './delivery/DeliveryLocationContext'
import { Header } from './components/Header'
import { EnquiryDrawer } from './components/EnquiryDrawer'
import { Catalogue } from './pages/Catalogue'
import { fetchCatalogue } from './api/client'
import { PRODUCTS as STATIC_PRODUCTS } from './data/catalogue'
import type { Product } from './types'

export default function App() {
  const [enquiryOpen, setEnquiryOpen] = useState(false)

  // Filter state is shared between the header (search) and the catalogue's
  // sidebar + filter bar, so everything stays in sync.
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('All')

  // Live catalogue. Falls back to the static list when the backend is
  // unreachable (stub mode returns the static list too).
  const [products, setProducts] = useState<Product[]>(STATIC_PRODUCTS)
  const [catalogueLoading, setCatalogueLoading] = useState(true)

  useEffect(() => {
    let alive = true
    fetchCatalogue()
      .then((list) => {
        if (alive && Array.isArray(list) && list.length) setProducts(list)
      })
      .catch(() => {
        // Backend unreachable — keep the static fallback already in state.
      })
      .finally(() => {
        if (alive) setCatalogueLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <CartProvider>
      <DeliveryLocationProvider>
        <Header
          onOpenEnquiry={() => setEnquiryOpen(true)}
          query={query}
          onQuery={setQuery}
        />
        <Catalogue
          products={products}
          loading={catalogueLoading}
          query={query}
          onQuery={setQuery}
          category={category}
          onSelectCategory={setCategory}
        />
        <EnquiryDrawer
          open={enquiryOpen}
          onClose={() => setEnquiryOpen(false)}
          products={products}
        />
      </DeliveryLocationProvider>
    </CartProvider>
  )
}
