-- ============================================
-- Jhonny Prompt 365 - SQL de creación de tablas
-- Ejecutar en Supabase > SQL Editor
-- ============================================

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  plain_password TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  profile_photo_url TEXT NOT NULL DEFAULT '',
  is_vip BOOLEAN NOT NULL DEFAULT false,
  can_edit_community BOOLEAN NOT NULL DEFAULT false,
  can_edit_vip_zone BOOLEAN NOT NULL DEFAULT false,
  vip_expiry_date TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabla de prompts
CREATE TABLE IF NOT EXISTS prompts (
  id TEXT PRIMARY KEY,
  author_name TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Otros',
  is_public BOOLEAN NOT NULL DEFAULT false,
  is_vip_only BOOLEAN NOT NULL DEFAULT false,
  image_url TEXT NOT NULL DEFAULT '',
  copy_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabla de mensajes del chat
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  from_user TEXT NOT NULL,
  to_user TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  "read" BOOLEAN NOT NULL DEFAULT false,
  edited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Desactivar seguridad a nivel de fila (RLS)
-- Ya que la app maneja autenticación manualmente
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Políticas públicas (la app controla acceso por código)
CREATE POLICY "Permitir todo en users" ON users
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir todo en prompts" ON prompts
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir todo en messages" ON messages
  FOR ALL USING (true) WITH CHECK (true);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_messages_from ON messages(from_user);
CREATE INDEX IF NOT EXISTS idx_messages_to ON messages(to_user);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_prompts_author ON prompts(author_name);
CREATE INDEX IF NOT EXISTS idx_prompts_public ON prompts(is_public);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
