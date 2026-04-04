import { X, MoveRight } from 'lucide-react';

export default function SelectionBar({ selectedCount, onMoveTo, onClear }) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'var(--bg-card)',
        borderTop: '1px solid var(--border-color)',
        padding: '12px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        boxShadow: 'var(--shadow-md)',
        zIndex: 100,
      }}
    >
      <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>
        {selectedCount} selected
      </span>
      <button
        type="button"
        onClick={onMoveTo}
        style={{
          background: 'var(--accent)',
          color: 'white',
          border: 'none',
          padding: '8px 16px',
          borderRadius: 'var(--radius-btn)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontWeight: 500,
        }}
      >
        <MoveRight size={16} />
        Move to...
      </button>
      <button
        type="button"
        onClick={onClear}
        style={{
          background: 'transparent',
          color: 'var(--text-muted)',
          border: '1px solid var(--border-color)',
          padding: '8px 16px',
          borderRadius: 'var(--radius-btn)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <X size={16} />
        Clear
      </button>
    </div>
  );
}