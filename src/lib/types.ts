export interface Product {
  id: number
  title: string
  price: number
  description: string
  category: string
  image: string
  rating: {
    rate: number
    count: number
  }
}

export interface CartItem {
  id: number
  title: string
  price: number
  image: string
  quantity: number
}

export interface Cart {
  items: CartItem[]
  total: number
  itemCount: number
}

export type SortOption = "price-asc" | "price-desc" | "title-asc" | "title-desc"

export interface ProductFilters {
  category: string
  search: string
  sort: SortOption
}
