import { Product } from "./types"

const BASE_URL = "https://fakestoreapi.com"

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const response = await fetch(`${BASE_URL}/products`)

    if (!response.ok) {
      throw new ApiError(`Failed to fetch products: ${response.statusText}`, response.status)
    }

    const products = await response.json()
    return products
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError("Network error occurred while fetching products")
  }
}

export async function fetchProduct(id: number): Promise<Product> {
  try {
    const response = await fetch(`${BASE_URL}/products/${id}`)

    if (!response.ok) {
      throw new ApiError(`Failed to fetch product: ${response.statusText}`, response.status)
    }

    const product = await response.json()
    return product
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError("Network error occurred while fetching product")
  }
}

export async function fetchCategories(): Promise<string[]> {
  try {
    const response = await fetch(`${BASE_URL}/products/categories`)

    if (!response.ok) {
      throw new ApiError(`Failed to fetch categories: ${response.statusText}`, response.status)
    }

    const categories = await response.json()
    return categories
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError("Network error occurred while fetching categories")
  }
}
