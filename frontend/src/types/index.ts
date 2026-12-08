export interface User { id: number; full_name: string; email: string; phone?: string | null; role: 'customer' | 'admin'; created_at: string }
export interface Category { id: number; name: string; description?: string | null; image?: string | null; item_count: number }
export interface MenuItem {
  id: number; name: string; description?: string | null; price: number; image?: string | null; category_id: number
  category_name?: string | null; ingredients?: string | null; is_available: boolean; is_featured: boolean
  food_type: 'veg' | 'non-veg'; popularity: number; created_at: string
}
export interface OrderItem { id: number; menu_item_id: number | null; item_name: string; quantity: number; price: number; subtotal: number }
export interface Order {
  id: number; order_number: string; user_id: number | null; customer_name: string; phone: string; email: string
  delivery_address: string; subtotal: number; tax: number; total: number; payment_method: string; status: string
  notes?: string | null; created_at: string; items: OrderItem[]
}
export const STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'] as const
