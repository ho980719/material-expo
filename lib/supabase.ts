import { createClient, SupabaseClient } from '@supabase/supabase-js';

// 기본 Supabase 설정 (환경 변수에서)
const defaultSupabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const defaultSupabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// 기본 클라이언트
export const supabase = createClient(defaultSupabaseUrl, defaultSupabaseAnonKey);

// 동적 클라이언트 생성
let dynamicSupabaseClient: SupabaseClient | null = null;

export const createDynamicSupabaseClient = (url: string, key: string): SupabaseClient => {
  dynamicSupabaseClient = createClient(url, key);
  return dynamicSupabaseClient;
};

// 현재 활성 클라이언트 반환 (동적 > 기본 순서)
export const getSupabaseClient = (): SupabaseClient => {
  return dynamicSupabaseClient || supabase;
};

// 데이터베이스 타입 정의 (Supabase에서 생성된 스키마 기반)
export interface Database {
  public: {
    Tables: {
      zone: {
        Row: {
          id: number;
          name: string;
          memo: string | null;
        };
        Insert: {
          id?: number;
          name: string;
          memo?: string | null;
        };
        Update: {
          id?: number;
          name?: string;
          memo?: string | null;
        };
      };
      material: {
        Row: {
          id: number;
          name: string;
          quantity: number;
          zone_id: number;
        };
        Insert: {
          id?: number;
          name: string;
          quantity: number;
          zone_id: number;
        };
        Update: {
          id?: number;
          name?: string;
          quantity?: number;
          zone_id?: number;
        };
      };
    };
  };
}

// 타입 안전한 Supabase 클라이언트
export const typedSupabase = supabase as any; // Database 타입 적용 시
