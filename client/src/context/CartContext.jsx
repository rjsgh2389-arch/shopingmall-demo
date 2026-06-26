import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  addCartItem as addCartItemApi,
  fetchMyCart,
  getCartItemCount,
  removeCartItem as removeCartItemApi,
  updateCartItem as updateCartItemApi,
} from '../api/carts'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { token, isLoggedIn } = useAuth()
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(false)

  const cartCount = useMemo(() => getCartItemCount(cart), [cart])

  const refreshCart = useCallback(async () => {
    if (!token) {
      setCart(null)
      return null
    }

    setLoading(true)

    try {
      const data = await fetchMyCart(token)
      setCart(data)
      return data
    } catch {
      setCart(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (isLoggedIn) {
      refreshCart()
    } else {
      setCart(null)
    }
  }, [isLoggedIn, refreshCart])

  const addToCart = async (productId, quantity = 1) => {
    if (!token) {
      throw new Error('로그인이 필요합니다.')
    }

    const data = await addCartItemApi(token, productId, quantity)
    setCart(data)
    return data
  }

  const updateItemQuantity = async (itemId, quantity) => {
    if (!token) return null

    const data = await updateCartItemApi(token, itemId, quantity)
    setCart(data)
    return data
  }

  const removeItem = async (itemId) => {
    if (!token) return null

    const data = await removeCartItemApi(token, itemId)
    setCart(data)
    return data
  }

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      loading,
      refreshCart,
      addToCart,
      updateItemQuantity,
      removeItem,
    }),
    [cart, cartCount, loading, refreshCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }

  return context
}
