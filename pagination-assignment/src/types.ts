export type Artwork = {
  id: number;
  title: string;
  place_of_origin?: string;
  artist_display?: string;
  inscriptions?: string;
  date_start?: number;
  date_end?: number;
};

export type PaginationMeta = {
  total: number;
  limit: number;
  current_page: number;
  total_pages: number;
};

export type ArtworksResponse = {
  data: Artwork[];
  pagination: PaginationMeta;
};

export type SelectionState = {
  selectedIds: Set<number>;
  deselectedIds: Set<number>;
  globalSelectFirstN: number | null;
};