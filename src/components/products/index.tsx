"use client"

import { useState, useEffect, useMemo } from "react"
import { Search, Filter, SortAsc, } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { fetchProducts, fetchCategories, ApiError } from "@/lib/api"
import { getCartFromStorage } from "@/lib/cart"
import type { Product, ProductFilters, SortOption, Cart } from "@/lib/types"
import ProductCard from "./product-card"
import ProductCardSkeleton from "./skeleton"
import Header from "./header"

export default function ProductsHomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cart, setCart] = useState<Cart>({ items: [], total: 0, itemCount: 0 })
  const [filters, setFilters] = useState<ProductFilters>({
    category: "all",
    search: "",
    sort: "title-asc",
  })

  const { theme, setTheme } = useTheme()

  // Load cart from localStorage on mount
  useEffect(() => {
    setCart(getCartFromStorage())
  }, [])

  // Fetch products and categories
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)

        const [productsData, categoriesData] = await Promise.all([fetchProducts(), fetchCategories()])

        setProducts(productsData)
        setCategories(categoriesData)
      } catch (err) {
        const errorMessage = err instanceof ApiError ? err.message : "Failed to load data"
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = products

    // Apply category filter
    if (filters.category !== "all") {
      filtered = filtered.filter((product) => product.category === filters.category)
    }

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter((product) => product.title.toLowerCase().includes(searchLower))
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (filters.sort) {
        case "price-asc":
          return a.price - b.price
        case "price-desc":
          return b.price - a.price
        case "title-asc":
          return a.title.localeCompare(b.title)
        case "title-desc":
          return b.title.localeCompare(a.title)
        default:
          return 0
      }
    })

    return filtered
  }, [products, filters])

  const handleRetry = () => {
    window.location.reload()
  }

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  const handleCartUpdate = (updatedCart: Cart) => {
    setCart(updatedCart)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header cart={cart} onToggleTheme={toggleTheme} onCartUpdate={handleCartUpdate} />
        <main className="container mx-auto px-4 py-6 sm:py-8">
          <div className="mb-6 sm:mb-8 space-y-4">
            <Skeleton className="h-8 sm:h-10 w-full max-w-md" />
            <div className="flex flex-col sm:flex-row gap-4">
              <Skeleton className="h-10 w-full sm:w-48" />
              <Skeleton className="h-10 w-full sm:w-48" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header cart={cart} onToggleTheme={toggleTheme} onCartUpdate={handleCartUpdate} />
        <main className="container mx-auto px-4 py-6 sm:py-8">
          <Alert className="max-w-md mx-auto">
            <AlertDescription className="text-center">
              {error}
              <Button onClick={handleRetry} variant="outline" size="sm" className="ml-4 bg-transparent">
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header cart={cart} onToggleTheme={toggleTheme} onCartUpdate={handleCartUpdate} />
      <main className="container mx-auto px-4 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8 space-y-4">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground">Products</h1>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search products..."
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              className="pl-10"
            />
          </div>

          {/* Filters and Sort */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Select
              value={filters.category}
              onValueChange={(value) => setFilters((prev) => ({ ...prev, category: value }))}
            >
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.sort}
              onValueChange={(value) => setFilters((prev) => ({ ...prev, sort: value as SortOption }))}
            >
              <SelectTrigger className="w-full sm:w-48">
                <SortAsc className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="title-asc">Name A-Z</SelectItem>
                <SelectItem value="title-desc">Name Z-A</SelectItem>
                <SelectItem value="price-asc">Price Low-High</SelectItem>
                <SelectItem value="price-desc">Price High-Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Results count */}
          <p className="text-muted-foreground text-sm">
            Showing {filteredProducts.length} of {products.length} products
          </p>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 sm:py-16">
            <p className="text-muted-foreground text-base sm:text-lg">No products found matching your criteria.</p>
            <p className="text-muted-foreground text-sm mt-2">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
