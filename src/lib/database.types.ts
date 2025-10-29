export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      shopify_requests: {
        Row: {
          process_id: string
          created_at: string
          product_name: string | null
          user_email: string | null
          image_front_url: string | null
          image_back_url: string | null
          image_side_url: string | null
          status: string
          output_data: Json | null
        }
        Insert: {
          process_id?: string
          created_at?: string
          product_name?: string | null
          user_email?: string | null
          image_front_url?: string | null
          image_back_url?: string | null
          image_side_url?: string | null
          status?: string
          output_data?: Json | null
        }
        Update: {
          process_id?: string
          created_at?: string
          product_name?: string | null
          user_email?: string | null
          image_front_url?: string | null
          image_back_url?: string | null
          image_side_url?: string | null
          status?: string
          output_data?: Json | null
        }
      }
    }
  }
}
