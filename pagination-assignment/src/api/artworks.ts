import axios from 'axios';
import type { ArtworksResponse } from '../types';

const API_BASE = 'https://api.artic.edu/api/v1';
const FIELDS = 'id,title,place_of_origin,artist_display,inscriptions,date_start,date_end';

export const fetchArtworks = async (
  page: number,
  limit: number = 10
): Promise<ArtworksResponse> => {
  try {
    const url = `${API_BASE}/artworks?page=${page}&limit=${limit}&fields=${FIELDS}`;
    const response = await axios.get(url);
    
    return {
      data: response.data.data,
      pagination: response.data.pagination,
    };
  } catch (error) {
    console.error('Error fetching artworks:', error);
    throw error;
  }
};