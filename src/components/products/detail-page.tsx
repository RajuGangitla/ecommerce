"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ShoppingCart, Star, Sun, Moon } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CartDropdown } from "@/components/cart-dropdown"
import { fetchProduct, ApiError } from "@/lib/api"
import { getCartFromStorage, addToCart } from "@/lib/cart"
import type { Product, Cart } from "@/lib/types"
import { toast } from "sonner"

export default function ProductDetailPage() {
    const params = useParams()
    const router = useRouter()
    const [product, setProduct] = useState<Product | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [cart, setCart] = useState<Cart>({ items: [], total: 0, itemCount: 0 })
    const [addingToCart, setAddingToCart] = useState(false)

    const { theme, setTheme } = useTheme()

    // Load cart from localStorage on mount
    useEffect(() => {
        setCart(getCartFromStorage())
    }, [])

    // Fetch product details
    useEffect(() => {
        async function loadProduct() {
            if (!params.id) return

            try {
                setLoading(true)
                setError(null)

                const productId = Number.parseInt(params.id as string)
                if (isNaN(productId)) {
                    throw new Error("Invalid product ID")
                }

                const productData = await fetchProduct(productId)
                setProduct(productData)
            } catch (err) {
                const errorMessage = err instanceof ApiError ? err.message : "Failed to load product"
                setError(errorMessage)
            } finally {
                setLoading(false)
            }
        }

        loadProduct()
    }, [params.id])

    const handleAddToCart = async () => {
        if (!product) return

        try {
            setAddingToCart(true)
            const updatedCart = addToCart(product, cart)
            setCart(updatedCart)

            toast.success("Added to cart", {
                description: `${product.title} has been added to your cart.`,
            })
        } catch (error) {
            toast.error("Error", {
                description: "Failed to add item to cart. Please try again.",
            })
        } finally {
            setAddingToCart(false)
        }
    }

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
                    <Skeleton className="h-8 w-24 mb-6" />
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                        <Skeleton className="aspect-square rounded-lg" />
                        <div className="space-y-4">
                            <Skeleton className="h-6 w-20" />
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-6 w-24" />
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-32 w-full" />
                            <Skeleton className="h-10 w-full sm:w-40" />
                        </div>
                    </div>
                </main>
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="min-h-screen bg-background">
                <Header cart={cart} onToggleTheme={toggleTheme} onCartUpdate={handleCartUpdate} />
                <main className="container mx-auto px-4 py-6 sm:py-8">
                    <Button variant="ghost" onClick={() => router.back()} className="mb-6">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>
                    <Alert className="max-w-md mx-auto">
                        <AlertDescription className="text-center">
                            {error || "Product not found"}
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
                <Button variant="ghost" onClick={() => router.back()} className="mb-6">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                </Button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                    {/* Product Image */}
                    <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                        <img
                            src={product.image || "/placeholder.svg"}
                            alt={product.title}
                            className="h-full w-full object-contain p-4 sm:p-6"
                        />
                    </div>

                    {/* Product Details */}
                    <div className="space-y-4 sm:space-y-6">
                        <div>
                            <Badge variant="secondary" className="mb-3">
                                {product.category}
                            </Badge>
                            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground mb-4 leading-tight">
                                {product.title}
                            </h1>
                            <div className="text-2xl sm:text-3xl font-bold text-primary mb-4">${product.price}</div>

                            {/* Rating */}
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-6">
                                <div className="flex items-center">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`h-5 w-5 ${i < Math.floor(product.rating.rate) ? "text-yellow-400 fill-current" : "text-muted-foreground"
                                                }`}
                                        />
                                    ))}
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    {product.rating.rate} ({product.rating.count} reviews)
                                </span>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <h2 className="text-lg font-semibold mb-3">Description</h2>
                            <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">{product.description}</p>
                        </div>

                        {/* Add to Cart Button */}
                        <div className="pt-2">
                            <Button
                                onClick={handleAddToCart}
                                disabled={addingToCart}
                                size="lg"
                                className="w-full sm:w-auto sm:min-w-48"
                            >
                                <ShoppingCart className="h-4 w-4 mr-2" />
                                {addingToCart ? "Adding..." : "Add to Cart"}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Additional Product Info */}
                <Card className="mt-8 sm:mt-12">
                    <CardContent className="p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-serif font-semibold mb-4">Product Information</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                            <div className="flex flex-col sm:flex-row">
                                <span className="font-medium text-foreground sm:min-w-20">Category:</span>
                                <span className="text-muted-foreground capitalize">{product.category}</span>
                            </div>
                            <div className="flex flex-col sm:flex-row">
                                <span className="font-medium text-foreground sm:min-w-16">Rating:</span>
                                <span className="text-muted-foreground">
                                    {product.rating.rate}/5 ({product.rating.count} reviews)
                                </span>
                            </div>
                            <div className="flex flex-col sm:flex-row">
                                <span className="font-medium text-foreground sm:min-w-12">Price:</span>
                                <span className="text-muted-foreground">${product.price}</span>
                            </div>
                            <div className="flex flex-col sm:flex-row">
                                <span className="font-medium text-foreground sm:min-w-24">Availability:</span>
                                <span className="text-green-600">In Stock</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}

function Header({
    cart,
    onToggleTheme,
    onCartUpdate,
}: {
    cart: Cart
    onToggleTheme: () => void
    onCartUpdate: (cart: Cart) => void
}) {
    const { theme } = useTheme()

    return (
        <header className="border-b border-border bg-card sticky top-0 z-50">
            <div className="container mx-auto px-4 py-3 sm:py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link
                            href="/"
                            className="text-lg sm:text-xl font-serif font-bold text-card-foreground hover:text-primary transition-colors"
                        >
                            E-Commerce
                        </Link>
                    </div>

                    <div className="flex items-center space-x-2 sm:space-x-4">
                        <Button variant="ghost" size="icon" onClick={onToggleTheme}>
                            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </Button>

                        <CartDropdown cart={cart} onCartUpdate={onCartUpdate} />
                    </div>
                </div>
            </div>
        </header>
    )
}
