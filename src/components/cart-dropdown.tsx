"use client"

import { useState } from "react"
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { updateCartItemQuantity, removeFromCart } from "@/lib/cart"
import type { Cart, CartItem } from "@/lib/types"
import { toast } from "sonner"

interface CartDropdownProps {
    cart: Cart
    onCartUpdate: (cart: Cart) => void
}

export function CartDropdown({ cart, onCartUpdate }: CartDropdownProps) {
    const [open, setOpen] = useState(false)

    const handleUpdateQuantity = (productId: number, newQuantity: number) => {
        try {
            const updatedCart = updateCartItemQuantity(productId, newQuantity, cart)
            onCartUpdate(updatedCart)

            if (newQuantity === 0) {
                toast.info("Item removed", {
                    description: "Item has been removed from your cart.",
                })
            }
        } catch (error) {
            toast.error("Error", {
                description: "Failed to update cart. Please try again.",
            })
        }
    }

    const handleRemoveItem = (productId: number) => {
        try {
            const updatedCart = removeFromCart(productId, cart)
            onCartUpdate(updatedCart)

            toast.error("Item removed", {
                description: "Item has been removed from your cart.",
            })
        } catch (error) {
            toast.error("Error", {
                description: "Failed to remove item. Please try again.",
            })
        }
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <ShoppingCart className="h-4 w-4" />
                    {cart.itemCount > 0 && (
                        <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                            {cart.itemCount}
                        </Badge>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 sm:w-96" align="end" sideOffset={8}>
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-base">Shopping Cart</h3>
                        <Badge variant="secondary" className="text-xs">
                            {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
                        </Badge>
                    </div>

                    {cart.items.length === 0 ? (
                        <div className="text-center py-8">
                            <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                            <p className="text-muted-foreground text-sm">Your cart is empty</p>
                            <p className="text-muted-foreground text-xs mt-1">Add some products to get started</p>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                                {cart.items.map((item) => (
                                    <CartItemRow
                                        key={item.id}
                                        item={item}
                                        onUpdateQuantity={handleUpdateQuantity}
                                        onRemove={handleRemoveItem}
                                    />
                                ))}
                            </div>

                            <Separator />

                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">Subtotal:</span>
                                    <span className="font-medium">${cart.total.toFixed(2)}</span>
                                </div>
                                <div className="flex items-center justify-between font-semibold text-base">
                                    <span>Total:</span>
                                    <span className="text-primary">${cart.total.toFixed(2)}</span>
                                </div>

                                <Button className="w-full" size="sm">
                                    Checkout ({cart.itemCount})
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}

function CartItemRow({
    item,
    onUpdateQuantity,
    onRemove,
}: {
    item: CartItem
    onUpdateQuantity: (id: number, quantity: number) => void
    onRemove: (id: number) => void
}) {
    return (
        <div className="flex items-start space-x-3 py-2">
            <div className="h-14 w-14 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                <img src={item.image || "/placeholder.svg"} alt={item.title} className="h-full w-full object-contain" />
            </div>

            <div className="flex-1 min-w-0 space-y-1">
                <p className="text-sm font-medium text-foreground line-clamp-2 leading-tight">{item.title}</p>
                <p className="text-sm text-primary font-semibold">${item.price}</p>

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 bg-transparent"
                            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                        >
                            <Minus className="h-3 w-3" />
                        </Button>

                        <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>

                        <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 bg-transparent"
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        >
                            <Plus className="h-3 w-3" />
                        </Button>
                    </div>

                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onRemove(item.id)}>
                        <Trash2 className="h-3 w-3" />
                    </Button>
                </div>
            </div>
        </div>
    )
}
