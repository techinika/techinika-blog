import { Asset } from "./article";

export interface BannerAd {
  id: string;
  title: string;
  image_url: string;
  link_url: string;
  description: string | null;
  location: 'sidebar' | 'article_inline';
  banner_type: 'square' | 'vertical' | 'horizontal';
  target_pages: string | null;
  target_categories: string | null;
  is_active: boolean;
  display_order: number;
  start_date: string | null;
  end_date: string | null;
  max_views: number;
  current_views: number;
  created_at: string;
  updated_at: string;
  image_ref: string | null;
  image: Asset | null;
}