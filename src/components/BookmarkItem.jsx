import { Edit2, Folder, Check } from 'lucide-react';

export default function BookmarkItem({ data, listeners, attributes, onEdit, showIcons = true, selectionMode = false, isSelected = false, onToggleSelection }) {
  const isFolder = !data.url;
  
  const faviconUrl = !isFolder && data.url 
    ? `https://www.google.com/s2/favicons?domain=${new URL(data.url).hostname}&sz=32`
    : '';

  const handleClick = (e) => {
    if (selectionMode) {
      e.preventDefault();
      e.stopPropagation();
      if (onToggleSelection) {
        onToggleSelection(data.id);
      }
      return;
    }
    if (!isFolder && data.url) {
      window.open(data.url, '_blank');
    }
  };

  return (
    <li
      className="bookmark-item"
      onClick={handleClick}
      onKeyUp={(e) => e.key === 'Enter' && handleClick(e)}
      {...listeners}
      {...attributes}
      tabIndex={0}
      role="button"
      style={isSelected ? { background: 'rgba(52, 152, 219, 0.15)' } : {}}
    >
      {selectionMode && (
        <div
          style={{
            width: 16,
            height: 16,
            marginRight: 8,
            border: isSelected ? '2px solid var(--accent)' : '1px solid var(--border-color)',
            borderRadius: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isSelected ? 'var(--accent)' : 'transparent',
            flexShrink: 0,
          }}
        >
          {isSelected && <Check size={12} color="white" />}
        </div>
      )}
      {showIcons && (isFolder ? (
         <div className="bookmark-favicon" style={{ background: 'var(--hover-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Folder size={14} color="var(--text-muted)" />
         </div>
      ) : faviconUrl ? (
         <img src={faviconUrl} alt="" className="bookmark-favicon" />
      ) : (
         <div className="bookmark-favicon" style={{background: '#ccc'}} />
      ))}
      <span className="bookmark-title">{data.title}</span>
      {onEdit && !selectionMode && (
        <button
          type="button"
          className="bookmark-item-edit-btn"
          title="Edit bookmark"
          aria-label="Edit bookmark"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onEdit(data);
          }}
        >
          <Edit2 size={12} />
        </button>
      )}
    </li>
  )
}