import React, { useRef, useState } from 'react';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Button } from 'primereact/button';
import { InputNumber } from 'primereact/inputnumber';
import type { SelectionState } from '../types';
import './SelectionOverlay.css'; 

interface SelectionOverlayProps {
  totalCount: number;
  onConfirm: (n: number) => void;
  state: SelectionState;
}

export const SelectionOverlay: React.FC<SelectionOverlayProps> = ({
  totalCount,
  onConfirm,
  state,
}) => {
  const op = useRef<OverlayPanel>(null);
  const [inputValue, setInputValue] = useState<number | null>(null);
  const [error, setError] = useState<string>('');

  const handleConfirm = () => {
    if (inputValue === null || inputValue <= 0) {
      setError('Please enter a number greater than 0');
      return;
    }

    if (inputValue > totalCount) {
      setError(`Cannot select more than ${totalCount} artworks. Will select all.`);
    } else {
      setError('');
    }

    onConfirm(Math.min(inputValue, totalCount));
    op.current?.hide();
    setInputValue(null);
  };

  return (
    <>
      <Button
        icon="pi pi-list"
        label="Select First N"
        onClick={(e) => {
          op.current?.toggle(e);
          setInputValue(null);
          setError('');
        }}
        className="p-button-outlined"
      />

      <OverlayPanel ref={op} className="overlay-container">
        <div className="overlay-content">
          <h3 className="overlay-title">Select First N Rows</h3>

          <p className="overlay-description">
            Enter the number of artworks to select from the beginning of the entire dataset.
            No pages will be prefetched.
          </p>

          <div className="input-group">
            <label className="input-label">Number of rows to select:</label>
            <InputNumber
              value={inputValue}
              onValueChange={(e) => setInputValue(e.value)}
              placeholder="e.g., 50"
              min={1}
              max={totalCount}
              className="input-number"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="info-text">
            Total available: {totalCount.toLocaleString()} artworks
            <br />
            Currently selected: {state.globalSelectFirstN || 0}
          </div>

          <div className="button-group">
            <Button
              label="Cancel"
              onClick={() => op.current?.hide()}
              className="p-button-secondary p-button-sm"
            />
            <Button
              label="Confirm"
              onClick={handleConfirm}
              className="p-button-sm"
            />
          </div>
        </div>
      </OverlayPanel>
    </>
  );
};
