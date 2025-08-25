import { Cart } from "@/lib/types"
import { Sun, Moon } from "lucide-react"
import { useTheme } from "next-themes"
import { CartDropdown } from "../cart-dropdown"
import { Button } from "../ui/button"
import Link from "next/link"

export default function Header({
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