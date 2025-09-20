import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Database types
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          auth_user_id: string
          username: string
          role: 'admin' | 'employee'
          security_question: string
          security_answer_hash: string
          created_at: string
          last_login: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          auth_user_id: string
          username: string
          role?: 'admin' | 'employee'
          security_question: string
          security_answer_hash: string
          created_at?: string
          last_login?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          auth_user_id?: string
          username?: string
          role?: 'admin' | 'employee'
          security_question?: string
          security_answer_hash?: string
          created_at?: string
          last_login?: string | null
          updated_at?: string
        }
      }
      vehicle_entries: {
        Row: {
          id: string
          plate: string
          tow_truck_plate: string
          entry_date: string
          entry_time: string
          reason: string
          brand: string
          model: string
          description: string
          unit_name: string
          exit_date: string | null
          exit_time: string | null
          delivered_by: string | null
          received_by: string | null
          received_by_tc: string | null
          received_by_phone: string | null
          fee: number
          status: 'parked' | 'released'
          is_night_tow: boolean
          parking_duration: string | null
          document_photo: string | null
          vehicle_photo: string | null
          exit_document_photo: string | null
          user_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          plate: string
          tow_truck_plate: string
          entry_date: string
          entry_time: string
          reason: string
          brand?: string
          model?: string
          description?: string
          unit_name: string
          exit_date?: string | null
          exit_time?: string | null
          delivered_by?: string | null
          received_by?: string | null
          received_by_tc?: string | null
          received_by_phone?: string | null
          fee?: number
          status?: 'parked' | 'released'
          is_night_tow?: boolean
          parking_duration?: string | null
          document_photo?: string | null
          vehicle_photo?: string | null
          exit_document_photo?: string | null
          user_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          plate?: string
          tow_truck_plate?: string
          entry_date?: string
          entry_time?: string
          reason?: string
          brand?: string
          model?: string
          description?: string
          unit_name?: string
          exit_date?: string | null
          exit_time?: string | null
          delivered_by?: string | null
          received_by?: string | null
          received_by_tc?: string | null
          received_by_phone?: string | null
          fee?: number
          status?: 'parked' | 'released'
          is_night_tow?: boolean
          parking_duration?: string | null
          document_photo?: string | null
          vehicle_photo?: string | null
          exit_document_photo?: string | null
          user_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      // Diğer tablolar için de benzer type'lar...
    }
  }
}