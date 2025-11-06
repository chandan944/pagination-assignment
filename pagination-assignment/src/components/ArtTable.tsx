import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator, type PaginatorPageChangeEvent } from 'primereact/paginator';
import { Button } from 'primereact/button';
import { Skeleton } from 'primereact/skeleton';
import { useArtworkPage } from '../hooks/useArtworkPage';
import { SelectionOverlay } from './SelectionOverlay';
import type { Artwork, SelectionState } from '../types';
import { isRowSelected, loadSelection, persistSelection } from '../utils/selection';
import './ArtTable.css';

export const ArtTable: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [selection, setSelection] = useState<SelectionState>({
    selectedIds: new Set(),
    deselectedIds: new Set(),
    globalSelectFirstN: null,
  });

  const { data, pagination, loading } = useArtworkPage(currentPage, pageSize);

  // Load selection from localStorage on mount
  useEffect(() => {
    const loaded = loadSelection();
    setSelection(loaded);
  }, []);

  // Persist selection to localStorage whenever it changes
  useEffect(() => {
    persistSelection(selection);
  }, [selection]);

  const handlePageChange = (e: PaginatorPageChangeEvent) => {
    setCurrentPage(e.page + 1);
  };

  const handleRowsPerPageChange = (e: PaginatorPageChangeEvent) => {
    setPageSize(e.rows);
    setCurrentPage(1);
  };

  const handleRowToggle = (artwork: Artwork, isSelected: boolean) => {
    setSelection((prev) => {
      const newSelection = {
        selectedIds: new Set(prev.selectedIds),
        deselectedIds: new Set(prev.deselectedIds),
        globalSelectFirstN: prev.globalSelectFirstN,
      };

      if (isSelected) {
        newSelection.selectedIds.add(artwork.id);
        newSelection.deselectedIds.delete(artwork.id);
      } else {
        newSelection.selectedIds.delete(artwork.id);
        if (prev.globalSelectFirstN !== null) {
          newSelection.deselectedIds.add(artwork.id);
        }
      }

      return newSelection;
    });
  };

  const handleSelectFirstN = (n: number) => {
    setSelection({
      selectedIds: new Set(),
      deselectedIds: new Set(),
      globalSelectFirstN: n,
    });
  };

  const handleClearSelection = () => {
    setSelection({
      selectedIds: new Set(),
      deselectedIds: new Set(),
      globalSelectFirstN: null,
    });
  };

  const getRowCheckboxStatus = (artwork: Artwork, index: number): boolean => {
    return isRowSelected(artwork.id, currentPage, pageSize, index, selection);
  };

  const selectedCount = selection.globalSelectFirstN
    ? Math.min(selection.globalSelectFirstN, pagination?.total || 0) -
      selection.deselectedIds.size
    : selection.selectedIds.size;

  if (loading && data.length === 0) {
    return (
      <div className="art-table-wrapper">
        <div className="table-card">
          <div style={{ padding: '32px' }}>
            <Skeleton height="40px" style={{ marginBottom: '16px' }} />
            <Skeleton count={8} height="40px" style={{ marginBottom: '8px' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="art-table-wrapper">
      <div className="table-card">
        {/* Toolbar */}
        <div className="toolbar">
          <div className="toolbar-left">
            <h1 className="table-title">Art Institute Collection</h1>
            <p className="table-subtitle">
              Showing 1 to {data.length} of {pagination?.total?.toLocaleString()} entries | 
              <span className="selection-count">Selected: {selectedCount}</span>
            </p>
          </div>
          <div className="toolbar-right">
            <SelectionOverlay
              totalCount={pagination?.total || 0}
              onConfirm={handleSelectFirstN}
              state={selection}
            />
            {selectedCount > 0 && (
              <Button
                icon="pi pi-trash"
                label="Clear Selection"
                onClick={handleClearSelection}
                className="p-button-danger p-button-outlined clear-btn"
              />
            )}
          </div>
        </div>

        {/* DataTable */}
        <div className="table-wrapper">
          <DataTable
            value={data}
            size="small"
            loading={loading}
            emptyMessage="No artworks found"
            className="art-data-table"
            style={{ width: '100%' }}
          >
            <Column
              selectionMode="multiple"
              headerStyle={{ width: '50px', textAlign: 'center' }}
              style={{ width: '50px', textAlign: 'center' }}
              body={(rowData: Artwork, { rowIndex }) => (
                <div className="checkbox-cell">
                  <input
                    type="checkbox"
                    checked={getRowCheckboxStatus(rowData, rowIndex)}
                    onChange={(e) => handleRowToggle(rowData, e.target.checked)}
                    className="custom-checkbox"
                    aria-label={`Select ${rowData.title}`}
                  />
                </div>
              )}
            />
            <Column
              field="title"
              header="TITLE"
              body={(rowData: Artwork) => (
                <span className="cell-title">
                  {rowData.title || 'N/A'}
                </span>
              )}
            />
            <Column
              field="place_of_origin"
              header="PLACE OF ORIGIN"
              body={(rowData: Artwork) => (
                <span className="cell-text">
                  {rowData.place_of_origin || 'N/A'}
                </span>
              )}
              style={{ width: '150px' }}
            />
            <Column
              field="artist_display"
              header="ARTIST"
              body={(rowData: Artwork) => (
                <span 
                  className="cell-text" 
                  title={rowData.artist_display || ''}
                >
                  {rowData.artist_display ? rowData.artist_display.substring(0, 60) : 'Unknown'}
                  {rowData.artist_display && rowData.artist_display.length > 60 ? '...' : ''}
                </span>
              )}
              style={{ width: '250px' }}
            />
            <Column
              field="inscriptions"
              header="INSCRIPTIONS"
              body={(rowData: Artwork) => (
                <span 
                  className="cell-text cell-truncate" 
                  title={rowData.inscriptions || ''}
                >
                  {rowData.inscriptions ? rowData.inscriptions.substring(0, 50) + '...' : 'N/A'}
                </span>
              )}
              style={{ width: '250px' }}
            />
            <Column
              field="date_start"
              header="START DATE"
              body={(rowData: Artwork) => (
                <span className="cell-text cell-center">
                  {rowData.date_start || 'N/A'}
                </span>
              )}
              style={{ width: '100px' }}
            />
            <Column
              field="date_end"
              header="END DATE"
              body={(rowData: Artwork) => (
                <span className="cell-text cell-center">
                  {rowData.date_end || 'N/A'}
                </span>
              )}
              style={{ width: '100px' }}
            />
          </DataTable>
        </div>

        {/* Pagination */}
        <div className="pagination-container">
          <Paginator
            first={(currentPage - 1) * pageSize}
            rows={pageSize}
            totalRecords={pagination?.total || 0}
            onPageChange={handlePageChange}
            onRowsChange={handleRowsPerPageChange}
            template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Page {currentPage} of {totalPages}"
            rowsPerPageOptions={[12, 20, 50, 100]}
          />
        </div>

        {/* Status Bar */}
        <div className="status-bar">
          Showing 1 to {data.length} of {pagination?.total?.toLocaleString()} entries
        </div>
      </div>
    </div>
  );
};