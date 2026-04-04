import { Edit2, Folder } from 'lucide-react';

export default function BookmarkItem({ data, listeners, attributes, onEdit, showIcons = true }) {
  const isFolder = !data.url;
  
  const faviconUrl = !isFolder && data.url 
    ? `https://www.google.com/s2/favicons?domain=${new URL(data.url).hostname}&sz=32`
    : '';

  const handleClick = () => {
     if (!isFolder && data.url) {
        window.open(data.url, '_blank');
     }
  };

  return (
    <li
      className="bookmark-item"
      onClick={handleClick}
      onKeyUp={(e) => e.key === 'Enter' && handleClick()}
      {...listeners}
      {...attributes}
      tabIndex={0}
      role="button"
    >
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
      {onEdit && (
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
