import React, { useState, useEffect } from 'react';
import Board from './components/Board';
import EditDialog from './components/EditDialog';
import SettingsDialog from './components/SettingsDialog';
import { useBookmarks } from './hooks/useBookmarks';

function App() {
  const { bookmarks, loading, refresh } = useBookmarks();
  const [editingCard, setEditingCard] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [showSettings, setShowSettings] = useState(false);
  const [columns, setColumns] = useState(() => {
    const saved = localStorage.getItem('dashboard-columns');
    return saved ? parseInt(saved, 10) : 5;
  });

  useEffect(() => {
    localStorage.setItem('dashboard-columns', columns);
    document.documentElement.style.setProperty('--columns', columns);
  }, [columns]);

  // 当书签数据更新时，同步更新正在编辑的卡片数据，防止对话框内容过时或因引用丢失而关闭
  useEffect(() => {
    if (editingCard) {
      const updatedCard = bookmarks.find(b => b.id === editingCard.id);
      if (updatedCard) {
        setEditingCard(updatedCard);
      }
    }
  }, [bookmarks, editingCard]);

  const filteredBookmarks = React.useMemo(() => {
    if (!searchQuery.trim()) return bookmarks;
    const lowerQuery = searchQuery.toLowerCase();
    
    return bookmarks.map(folder => {
      const filteredChildren = (folder.children || []).filter(item => 
        (item.title && item.title.toLowerCase().includes(lowerQuery)) || 
        (item.url && item.url.toLowerCase().includes(lowerQuery))
      );
      
      const folderMatches = folder.title && folder.title.toLowerCase().includes(lowerQuery);

      if (folderMatches || filteredChildren.length > 0) {
        return {
          ...folder,
          children: (folderMatches && filteredChildren.length === 0) ? folder.children : filteredChildren
        };
      }
      return null;
    }).filter(Boolean);
  }, [bookmarks, searchQuery]);

  return (
    <div className="dashboard-container">
      <div className="header-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '32px', position: 'relative' }}>
        <div className="search-bar" style={{ margin: 0, flex: 1, maxWidth: '600px', position: 'relative' }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="search-icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input 
            type="text" 
            placeholder="搜索网页或书签..." 
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <button 
          className="settings-btn" 
          onClick={() => setShowSettings(true)}
          style={{ 
            position: 'absolute', 
            right: 0, 
            background: 'none', 
            border: 'none', 
            cursor: 'pointer',
            color: 'var(--text-main)',
            padding: '8px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background-color 0.2s',
            boxShadow: 'var(--shadow-sm)',
            backgroundColor: 'var(--bg-card)'
          }}
          title="设置"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
        </button>
      </div>

      {loading ? (
        <div style={{textAlign: 'center', marginTop: 50}}>加载中...</div>
      ) : (
        <Board initialCards={filteredBookmarks} onEditCard={(card) => setEditingCard(card)} columns={columns} />
      )}
      
      {editingCard && (
        <EditDialog 
          card={editingCard} 
          onClose={() => setEditingCard(null)} 
          onRefresh={() => {
             refresh();
          }}
        />
      )}

      {showSettings && (
        <SettingsDialog 
          currentColumns={columns}
          onClose={() => setShowSettings(false)}
          onSave={(newColumns) => {
            setColumns(newColumns);
            setShowSettings(false);
          }}
        />
      )}
    </div>
  );
}

export default App;
