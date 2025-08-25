import { CartItem } from "./types"
import { Product } from "./types"
import { Cart } from "./types"

const CART_STORAGE_KEY = "ecommerce-cart"

export function getCartFromStorage(): Cart {
  if (typeof window === "undefined") {
    return { items: [], total: 0, itemCount: 0 }
  }

  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY)
    if (!stored) {
      return { items: [], total: 0, itemCount: 0 }
    }

    const cart = JSON.parse(stored) as Cart
    return cart
  } catch (error) {
    console.error("Error loading cart from storage:", error)
    return { items: [], total: 0, itemCount: 0 }
  }
}

export function saveCartToStorage(cart: Cart): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  } catch (error) {
    console.error("Error saving cart to storage:", error)
  }
}

export function addToCart(product: Product, currentCart: Cart): Cart {
  const existingItem = currentCart.items.find((item) => item.id === product.id)

  let newItems: CartItem[]

  if (existingItem) {
    newItems = currentCart.items.map((item) =>
      item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
    )
  } else {
    const newItem: CartItem = {
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1,
    }
    newItems = [...currentCart.items, newItem]
  }

  const newCart = calculateCartTotals(newItems)
  saveCartToStorage(newCart)
  return newCart
}

export function removeFromCart(productId: number, currentCart: Cart): Cart {
  const newItems = currentCart.items.filter((item) => item.id !== productId)
  const newCart = calculateCartTotals(newItems)
  saveCartToStorage(newCart)
  return newCart
}

export function updateCartItemQuantity(productId: number, quantity: number, currentCart: Cart): Cart {
  if (quantity <= 0) {
    return removeFromCart(productId, currentCart)
  }

  const newItems = currentCart.items.map((item) => (item.id === productId ? { ...item, quantity } : item))

  const newCart = calculateCartTotals(newItems)
  saveCartToStorage(newCart)
  return newCart
}

function calculateCartTotals(items: CartItem[]): Cart {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return {
    items,
    total: Math.round(total * 100) / 100, // Round to 2 decimal places
    itemCount,
  }
}
