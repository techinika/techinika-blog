export const baseUrl = "https://techinika.com";

export const authorSelectStr = `id,name,title,image_url,username,created_at,lang,bio,external_link`;
export const categorySelectStr = `id,name`;
export const contributorSelectStr = `author:${authorSelectStr}`;
export const assetSelectStr = `id,name,url,type,views,created_at,updated_at,author_id`;

export const articleSelectStr = `id,title,slug,summary,content,image,created_at,updated_at,date,views,tags,read_time,ai_summary,author:${authorSelectStr},category:${categorySelectStr},contributors:${contributorSelectStr},thumbnail:${assetSelectStr}`;
export const smallArticleSelectStr = `id,title,slug,summary,image,created_at,tags,read_time,thumbnail:${assetSelectStr}`;

export const metadataDefaults = {
  siteName: "Techinika",
  baseUrl,
  locale: "en_US",
  social: {
    twitter: "@techinika",
  },
};