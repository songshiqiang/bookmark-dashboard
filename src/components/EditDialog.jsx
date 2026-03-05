import React, { useState } from 'react';
import { X, Edit2, Trash2 } from 'lucide-react';
import { updateBookmark, removeBookmark, createBookmark } from '../lib/bookmarks';

export default function EditDialog({ card, onClose, onRefresh }) {
  const [title, setTitle] = useState(card.title || '');
  const [urlInput, setUrlInput] = useState('');
  
  // 正在编辑的书签子项的 ID
  const [editingItemId, setEditingItemId] = useState(null);
  const [editItemTitle, setEditItemTitle] = useState('');
  const [editItemUrl, setEditItemUrl] = useState('');

  // 正在编辑的主卡片标题
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  if (!card) return null;

  const handleUpdateTitle = async () => {
    if (title && title !== card.title) {
      await updateBookmark(card.id, { title });
      onRefresh();
    }
    setIsEditingTitle(false);
  };

  const handleAddUrl = async () => {
    if (urlInput.trim()) {
      await createBookmark({
        parentId: card.id,
        title: urlInput, // 直接用 url 当作 title
        url: urlInput
      });
      setUrlInput('');
      onRefresh();
    }
  };

  const handleRemoveItem = async (id) => {
     await removeBookmark(id);
     onRefresh();
  };

  const startEditItem = (child) => {
     setEditingItemId(child.id);
     setEditItemTitle(child.title || '');
     setEditItemUrl(child.url || '');
  };

  const saveEditItem = async (id) => {
     await updateBookmark(id, { title: editItemTitle, url: editItemUrl });
     setEditingItemId(null);
     onRefresh();
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog-content" onClick={e => e.stopPropagation()}>
        <div className="dialog-header">
            <div className={`dialog-title-editor ${isEditingTitle ? 'edit-mode' : 'view-mode'}`}>
             {isEditingTitle ? (
               <>
                 <input 
                   value={title} 
                   onChange={e => setTitle(e.target.value)} 
                   autoFocus
                   onKeyDown={e => {
                     if (e.key === 'Enter') handleUpdateTitle();
                     if (e.key === 'Escape') {
                       setTitle(card.title || '');
                       setIsEditingTitle(false);
                     }
                   }}
                   className="dialog-title-input edit-active"
                 />
                 <button type="button" className="primary-btn save-title-btn" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleUpdateTitle(); }}>保存</button>
               </>
             ) : (
               <>
                 <span className="dialog-title-text">{card.title}</span>
                 <button type="button" className="icon-btn edit-title-btn" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setTitle(card.title || ''); setIsEditingTitle(true);}}>
                   <Edit2 size={16} />
                 </button>
               </>
             )}
           </div>
           <button type="button" onClick={onClose} className="dialog-close-btn"><X size={20}/></button>
        </div>
        
        <div className="dialog-body">
           <div className="dialog-add-row">
             <input 
               placeholder="输入网页链接..." 
               value={urlInput}
               onChange={e => setUrlInput(e.target.value)}
               onKeyDown={e => e.key === 'Enter' && handleAddUrl()}
             />
             <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAddUrl(); }} className="primary-btn">添加</button>
           </div>
           
           <ul className="dialog-list">
             {(card.children || []).map(child => (
                <li key={child.id} className="dialog-list-item">
                  <div className="dialog-item-info">
                     {editingItemId === child.id ? (
                        <div style={{display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, marginRight: '12px'}}>
                           <input 
                             value={editItemTitle} 
                             onChange={e => setEditItemTitle(e.target.value)} 
                             placeholder="标题"
                             style={{padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '13px'}}
                           />
                           <input 
                             value={editItemUrl} 
                             onChange={e => setEditItemUrl(e.target.value)} 
                             placeholder="URL"
                             style={{padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '12px'}}
                           />
                        </div>
                     ) : (
                        <>
                           <span className="icon">{child.url ? '🔗' : '📁'}</span>
                           <span className="text">{child.title || child.url}</span>
                        </>
                     )}
                  </div>
                  <div className="dialog-item-actions">
                     {editingItemId === child.id ? (
                        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); saveEditItem(child.id); }} style={{color: 'var(--accent)', fontSize: '13px', fontWeight: 'bold'}}>保存</button>
                     ) : (
                        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); startEditItem(child); }}><Edit2 size={14} /></button>
                     )}
                     <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleRemoveItem(child.id); }}><Trash2 size={14} /></button>
                  </div>
               </li>
             ))}
           </ul>
        </div>
        
        <div className="dialog-footer">
          <button type="button" className="primary-btn" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClose(); }}>完成</button>
        </div>
      </div>
    </div>
  );
}
