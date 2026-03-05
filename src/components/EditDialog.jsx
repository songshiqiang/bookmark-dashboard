import React, { useState } from 'react';
import { Edit2, Trash2, X } from 'lucide-react';
import { updateBookmark, removeBookmark, createBookmark } from '../lib/bookmarks';
import BookmarkEditDialog from './BookmarkEditDialog';



export default function EditDialog({
  card,
  allFolders,
  onClose,
  onRefresh,
  onBookmarkDeleted,
  onBookmarkUpdated,
  onBookmarkCreated,
}) {
  const [title, setTitle] = useState(card.title || '');
  const [urlInput, setUrlInput] = useState('');
  
  // Currently editing bookmark child item
  const [editingBookmark, setEditingBookmark] = useState(null);

  // Currently editing main card title
  const [isEditingTitle, setIsEditingTitle] = useState(false);


  if (!card) return null;
  const currentCardParentId = String(card.parentId || '');

  const handleUpdateTitle = async () => {
    if (title && title !== card.title) {
      await updateBookmark(card.id, { title });

      if (onBookmarkUpdated) {
        onBookmarkUpdated({
          id: card.id,
          title,
          parentId: currentCardParentId,
          previousParentId: currentCardParentId,
        });
      } else if (onRefresh) {
        onRefresh();
      }
    }
    setIsEditingTitle(false);
  };

  const handleAddUrl = async () => {
    const nextUrl = urlInput.trim();
    if (nextUrl) {
      const created = await createBookmark({
        parentId: card.id,
        title: nextUrl, // Use URL as title
        url: nextUrl,
      });
      setUrlInput('');

      if (onBookmarkCreated) {
        onBookmarkCreated({
          parentId: card.id,
          bookmark: {
            ...created,
            parentId: String(created?.parentId || card.id),
          },
          index: Number.isInteger(created?.index) ? created.index : null,
        });
      } else if (onRefresh) {
        onRefresh();
      }
    }
  };

  const handleDeleteCard = async () => {
    await removeBookmark(card.id);
    if (onBookmarkDeleted) {
      onBookmarkDeleted(card.id);
    } else if (onRefresh) {
      onRefresh();
    }
    onClose();
  };

  const handleRemoveItem = async (id) => {
     await removeBookmark(id);
     if (onBookmarkDeleted) {
       onBookmarkDeleted(id);
     } else if (onRefresh) {
       onRefresh();
     }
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
                 <button type="button" className="primary-btn save-title-btn" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleUpdateTitle(); }}>Save</button>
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
               placeholder="Enter URL..." 
               value={urlInput}
               onChange={e => setUrlInput(e.target.value)}
               onKeyDown={e => e.key === 'Enter' && handleAddUrl()}
             />
             <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAddUrl(); }} className="primary-btn">Add</button>
           </div>
           
            <ul className="dialog-list">
              {(card.children || []).map(child => (
                 <li key={child.id} className="dialog-list-item">
                   <div className="dialog-item-info">
                      <span className="icon">{child.url ? '🔗' : '📁'}</span>
                      <span className="text">{child.title || child.url}</span>
                   </div>
                   <div className="dialog-item-actions">
                      <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setEditingBookmark(child); }}><Edit2 size={14} /></button>
                      <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleRemoveItem(child.id); }}><Trash2 size={14} /></button>
                   </div>
                </li>
              ))}
            </ul>

        </div>
        
        <div className="dialog-footer">
          <button type="button" className="bookmark-edit-delete" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteCard(); }}>Delete Card</button>
          <button type="button" className="primary-btn" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClose(); }}>Done</button>
        </div>

        {editingBookmark && (
          <BookmarkEditDialog
            bookmark={editingBookmark}
            folders={allFolders}
            onClose={() => setEditingBookmark(null)}
            onRefresh={onRefresh}
          />
        )}
      </div>
    </div>

  );
}
