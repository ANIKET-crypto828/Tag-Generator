export interface CategorizationResult {
  success: boolean;
  productId: string;
  categorization: {
    primaryCategory: string;
    subCategory: string;
    tags: string[];
    sustainabilityFilters: string[];
  };
}