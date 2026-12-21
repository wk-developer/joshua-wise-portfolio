"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Menu, X, Github, Youtube, Mail, ShoppingCart } from "lucide-react"
import { useCart } from "@/components/cart-context"
import logo from "../images/Wiseking brand logo 1_1.jpeg"

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { cart, loading: cartLoading } = useCart()
  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navItems = [
    { href: "/#hire", label: "Hire Me" },
    { href: "/#services", label: "Services" },
    { href: "/#projects", label: "Projects" },
    { href: "/#about", label: "About" },
    { href: "/#features", label: "Skills" },
    { href: "/#community", label: "Community" },
    { href: "/#contact", label: "Contact" },
  ]

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        scrolled ? "glass-card shadow-lg" : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <a href="/" className="flex items-center space-x-2 hover:opacity-90 transition-opacity">
            <Image
              src={logo}
              alt="Wiseking Logo"
              width={40}
              height={40}
              className="bg-primary rounded-lg"
            />
            <span className="text-xl font-bold text-primary">{"Wiseking"}</span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-foreground hover:text-primary transition-all duration-300 font-medium relative group"
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {cartItemCount > 0 && (
              <Button variant="ghost" size="icon" className="hover:bg-primary/10 relative" asChild>
                <a href="/payment">
                  <ShoppingCart className="w-4 h-4" />
                  <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                </a>
              </Button>
            )}
            <Button variant="ghost" size="icon" className="hover:bg-primary/10" asChild>
              <a href="https://github.com/wk-developer" target="_blank" rel="noopener noreferrer">
                <Github className="w-4 h-4" />
              </a>
            </Button>
            <Button variant="ghost" size="icon" className="hover:bg-primary/10" asChild>
              <a href="https://www.youtube.com/channel/UCuxYS741Sp_d4-Apx9ojX2g" target="_blank" rel="noopener noreferrer">
                <Youtube className="w-4 h-4" />
              </a>
            </Button>
            <Button variant="ghost" size="icon" className="hover:bg-primary/10" asChild>
              <a href="mailto:w.kdevs@gmail.com">
                <Mail className="w-4 h-4" />
              </a>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden hover:bg-primary/10"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>

        {isOpen && (
          <div className="md:hidden mt-4 glass-card rounded-xl p-6 animate-in slide-in-from-top-2 duration-300">
            <div className="space-y-4">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="block py-3 text-foreground hover:text-primary transition-colors duration-300 font-medium border-b border-border/50 last:border-b-0"
                  onClick={() => setIsOpen(false)}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="flex justify-center space-x-4 mt-6 pt-4 border-t border-border/50">
              {cartItemCount > 0 && (
                <Button variant="ghost" size="icon" className="hover:bg-primary/10 relative" asChild>
                  <a href="/payment">
                    <ShoppingCart className="w-4 h-4" />
                    <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  </a>
                </Button>
              )}
              <Button variant="ghost" size="icon" className="hover:bg-primary/10" asChild>
                <a href="https://github.com/wk-developer" target="_blank" rel="noopener noreferrer">
                  <Github className="w-4 h-4" />
                </a>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-primary/10" asChild>
                <a href="https://www.youtube.com/channel/UCuxYS741Sp_d4-Apx9ojX2g" target="_blank" rel="noopener noreferrer">
                  <Youtube className="w-4 h-4" />
                </a>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-primary/10" asChild>
                <a href="mailto:contact@joshuawise.dev">
                  <Mail className="w-4 h-4" />
                </a>
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
