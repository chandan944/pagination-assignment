import type { SelectionState } from '../types';


export const isRowSelected = (
  id: number,
  currentPage: number,
  pageSize: number,
  indexOnPage: number,
  state: SelectionState
): boolean => {

  if (state.selectedIds.has(id)) return true;
 
  if (state.deselectedIds.has(id)) return false;
  
  if (state.globalSelectFirstN !== null) {
    const globalIndex = (currentPage - 1) * pageSize + indexOnPage;
    return globalIndex < state.globalSelectFirstN;
  }
  
  return false;
};

/**
 * Calculates total selected count across all pages
 */
export const calculateSelectedCount = (
  state: SelectionState,
  totalCount: number
): number => {
  if (state.globalSelectFirstN !== null) {
    // Total = first N - deselected + explicit selections beyond N
    const baseCount = Math.min(state.globalSelectFirstN, totalCount);
    const deselectedInRange = Array.from(state.deselectedIds).filter(
      id => state.selectedIds.has(id) === false
    ).length;
    const extraSelected = Array.from(state.selectedIds).filter(
      id => {
        // Count items selected explicitly beyond the first N
        // This is a simplification; in production, you'd need to check actual IDs
        return id >= (state.globalSelectFirstN || 0);
      }
    ).length;
    
    return baseCount - deselectedInRange + extraSelected;
  }
  
  return state.selectedIds.size;
};

/**
 * Persists selection state to localStorage
 */
export const persistSelection = (state: SelectionState, key: string = 'artworkSelection'): void => {
  const serialized = {
    selectedIds: Array.from(state.selectedIds),
    deselectedIds: Array.from(state.deselectedIds),
    globalSelectFirstN: state.globalSelectFirstN,
  };
  localStorage.setItem(key, JSON.stringify(serialized));
};

/**
 * Loads selection state from localStorage
 */
export const loadSelection = (key: string = 'artworkSelection'): SelectionState => {
  try {
    const data = localStorage.getItem(key);
    if (!data) {
      return {
        selectedIds: new Set(),
        deselectedIds: new Set(),
        globalSelectFirstN: null,
      };
    }
    
    const parsed = JSON.parse(data);
    return {
      selectedIds: new Set(parsed.selectedIds),
      deselectedIds: new Set(parsed.deselectedIds),
      globalSelectFirstN: parsed.globalSelectFirstN,
    };
  } catch {
    return {
      selectedIds: new Set(),
      deselectedIds: new Set(),
      globalSelectFirstN: null,
    };
  }
};