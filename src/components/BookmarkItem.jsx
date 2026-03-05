import React from 'react';
import { GripVertical, Folder } from 'lucide-react';

export default function BookmarkItem({ data, listeners }) {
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
    <li className="bookmark-item" onClick={handleClick}>
      {isFolder ? (
         <div className="bookmark-favicon" style={{ background: 'var(--hover-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Folder size={14} color="var(--text-muted)" />
         </div>
      ) : faviconUrl ? (
         <img src={faviconUrl} alt="icon" className="bookmark-favicon" />
      ) : (
         <div className="bookmark-favicon" style={{background: '#ccc'}} />
      )}
      <span className="bookmark-title">{data.title}</span>
      {/* 拖拽把手：传入 listeners 并阻止点击冒泡（避免触发父级的链接打开） */}
      <div className="drag-handle" {...listeners} onClick={e => e.stopPropagation()}>
         <GripVertical size={14} />
      </div>
    </li>
  )
}
