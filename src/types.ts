// ✅ Product Interface
export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    stockQuantity: number;
    imageUrls: string[];
    slug: string;
    entreprise?: { // ✅ Make entreprise optional
      id: string;
      name: string;
    };
    entrepriseId?: string;
    discount?: number;
    sku?: string;
    marque?: string;
    taille?: string;
    poids?: number;
    reference?: string;
    category?: {
      id: number;
      name: string;
    };
    characteristics?: Array<{
      key: string;
      value: string;
    }>;
    vatRate: number; // VAT rate in percentage
    shippingCost: number; // Shipping cost in DT
    freeShipping: boolean; // Whether shipping is free
}
  
  
  // ✅ Wishlist Item Interface (Similar to Product but may have different structure)
  export interface WishlistItem {
    id: string;
    name: string;
    price: number;
    imageUrls: string[];
    entreprise: {
      id: string;
      name: string;
    };
  }
  