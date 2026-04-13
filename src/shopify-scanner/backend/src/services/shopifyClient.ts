export interface ShopifyConfig {
  store: string;
  token: string;
}

export interface ThemeAsset {
  key: string;
  public_url?: string;
  created_at: string;
  updated_at: string;
  content_type: string;
  size: number;
  checksum: string;
  theme_id: number;
}

export interface ThemeAssetWithContent extends ThemeAsset {
  value?: string;
  attachment?: string;
}

export interface ShopifyTheme {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  role: 'main' | 'unpublished' | 'demo';
  theme_store_id: number | null;
  previewable: boolean;
  processing: boolean;
  admin_graphql_api_id: string;
}

export interface ShopifyPage {
  id: number;
  title: string;
  handle: string;
  body_html: string;
  published_at: string | null;
}

export interface ShopifyCollection {
  id: number;
  title: string;
  handle: string;
  published_at: string | null;
}

export interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  status: string;
}

export interface ShopifyMenu {
  handle: string;
  title: string;
  items: ShopifyMenuItem[];
}

export interface ShopifyMenuItem {
  title: string;
  url: string;
  type: string;
  items?: ShopifyMenuItem[];
}

const API_VERSION = '2024-01';

export class ShopifyClient {
  private baseUrl: string;
  private headers: Record<string, string>;

  constructor(config: ShopifyConfig) {
    // Validate store subdomain — alphanumeric + hyphens only
    if (!/^[a-zA-Z0-9-]+$/.test(config.store)) {
      throw new Error('Invalid store subdomain');
    }
    this.baseUrl = `https://${config.store}.myshopify.com/admin/api/${API_VERSION}`;
    this.headers = {
      'X-Shopify-Access-Token': config.token,
      'Content-Type': 'application/json',
    };
  }

  private async get<T>(path: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: this.headers,
    });
    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.status} ${response.statusText} for ${path}`);
    }
    return response.json() as Promise<T>;
  }

  private async put<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'PUT',
      headers: this.headers,
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.status} ${response.statusText} for PUT ${path}`);
    }
    return response.json() as Promise<T>;
  }

  async getThemes(): Promise<ShopifyTheme[]> {
    const data = await this.get<{ themes: ShopifyTheme[] }>('/themes.json');
    return data.themes;
  }

  async getMainTheme(): Promise<ShopifyTheme> {
    const themes = await this.getThemes();
    const main = themes.find((t) => t.role === 'main');
    if (!main) throw new Error('No main theme found');
    return main;
  }

  async getThemeAssets(themeId: number): Promise<ThemeAsset[]> {
    const data = await this.get<{ assets: ThemeAsset[] }>(`/themes/${themeId}/assets.json`);
    return data.assets;
  }

  async getAssetContent(themeId: number, key: string): Promise<ThemeAssetWithContent> {
    const encoded = encodeURIComponent(key);
    const data = await this.get<{ asset: ThemeAssetWithContent }>(
      `/themes/${themeId}/assets.json?asset[key]=${encoded}`
    );
    return data.asset;
  }

  async updateAsset(themeId: number, key: string, value: string): Promise<ThemeAssetWithContent> {
    const data = await this.put<{ asset: ThemeAssetWithContent }>(
      `/themes/${themeId}/assets.json`,
      { asset: { key, value } }
    );
    return data.asset;
  }

  async getPages(): Promise<ShopifyPage[]> {
    const data = await this.get<{ pages: ShopifyPage[] }>('/pages.json?limit=250');
    return data.pages;
  }

  async getCustomCollections(): Promise<ShopifyCollection[]> {
    const data = await this.get<{ custom_collections: ShopifyCollection[] }>(
      '/custom_collections.json?limit=250'
    );
    return data.custom_collections;
  }

  async getSmartCollections(): Promise<ShopifyCollection[]> {
    const data = await this.get<{ smart_collections: ShopifyCollection[] }>(
      '/smart_collections.json?limit=250'
    );
    return data.smart_collections;
  }

  async getProducts(): Promise<ShopifyProduct[]> {
    const data = await this.get<{ products: ShopifyProduct[] }>('/products.json?limit=250&fields=id,title,handle,status');
    return data.products;
  }
}
