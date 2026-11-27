-- migrations/<timestamp>_create_blog_tables.sql

-- 1. Create the "authors" table
-- Stores author details, with a unique constraint for name and language
CREATE TABLE IF NOT EXISTS authors (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  lang text NOT NULL DEFAULT 'en',
  name text NOT NULL,
  bio text,
  image_url text,
  external_link text,
  
  -- Ensures an author name is unique within each language
  CONSTRAINT authors_name_lang_unique UNIQUE (name, lang)
);


-- 2. Create the "categories" table
-- Stores article categories, with a unique constraint for the name and language
CREATE TABLE IF NOT EXISTS categories (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  lang text NOT NULL DEFAULT 'en',
  name text NOT NULL,

  -- Ensures a category name is unique within each language
  CONSTRAINT categories_name_lang_unique UNIQUE (name, lang)
);


-- 3. Create the "articles" table with foreign keys
-- This table links to authors and categories
CREATE TABLE IF NOT EXISTS articles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  lang text NOT NULL DEFAULT 'en',
  
  -- Article content fields
  title text NOT NULL,
  slug text NOT NULL,
  
  -- Foreign key relationships to link articles to authors and categories
  author_id uuid REFERENCES authors(id) ON DELETE SET NULL, 
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL, 
  
  -- Metadata
  date text NOT NULL,
  read_time text,
  image text,
  
  -- Content and structure
  content text NOT NULL,
  table_of_contents jsonb,

  -- Ensures an article slug is unique within each language
  CONSTRAINT articles_slug_lang_unique UNIQUE (slug, lang)
);


-- 4. Create the "trending_technologies" table (standalone)
CREATE TABLE IF NOT EXISTS trending_technologies (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  lang text NOT NULL DEFAULT 'en',
  name text NOT NULL,
  description text NOT NULL,
  learn_more_links jsonb,
  CONSTRAINT trending_tech_name_lang_unique UNIQUE (name, lang)
);


-- 5. Create the "featured_startups" table (standalone)
CREATE TABLE IF NOT EXISTS featured_startups (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  lang text NOT NULL DEFAULT 'en',
  name text NOT NULL,
  logo_url text,
  description text NOT NULL,
  learn_more_links jsonb,
  CONSTRAINT featured_startups_name_lang_unique UNIQUE (name, lang)
);


-- 6. Create the "quick_bytes" table (standalone)
CREATE TABLE IF NOT EXISTS quick_bytes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  lang text NOT NULL DEFAULT 'en',
  title text NOT NULL,
  content text NOT NULL,
  link text,
  CONSTRAINT quick_bytes_title_lang_unique UNIQUE (title, lang)
);


-- 7. Create the "featured_videos" table (standalone)
CREATE TABLE IF NOT EXISTS featured_videos (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  lang text NOT NULL DEFAULT 'en',
  title text NOT NULL,
  url text NOT NULL,
  description text NOT NULL,
  learn_more_links jsonb,
  CONSTRAINT featured_videos_title_lang_unique UNIQUE (title, lang)
);