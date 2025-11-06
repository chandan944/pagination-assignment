import { useState, useEffect } from 'react';
import { fetchArtworks } from '../api/artworks';
import type { Artwork, PaginationMeta } from '../types';

type UseArtworkPageState = {
  data: Artwork[];
  pagination: PaginationMeta | null;
  loading: boolean;
  error: Error | null;
};

export const useArtworkPage = (page: number, pageSize: number = 10) => {
  const [state, setState] = useState<UseArtworkPageState>({
    data: [],
    pagination: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const loadData = async () => {
      setState(prev => ({ ...prev, loading: true, error: null }));
      try {
        const result = await fetchArtworks(page, pageSize);
        setState({
          data: result.data,
          pagination: result.pagination,
          loading: false,
          error: null,
        });
      } catch (err) {
        setState({
          data: [],
          pagination: null,
          loading: false,
          error: err instanceof Error ? err : new Error('Unknown error'),
        });
      }
    };

    loadData();
  }, [page, pageSize]);

  return state;
};