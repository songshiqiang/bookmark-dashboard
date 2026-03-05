import { useState } from 'react';
import { X, Columns3, Minus, Plus } from 'lucide-react';
import '../dialog.css';

export default function SettingsDialog({ currentColumns, onClose, onSave }) {
  const [columns, setColumns] = useState(currentColumns);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(columns);
  };

  // 增减列数，限制范围 1-12
  const increment = () => setColumns(prev => Math.min(prev + 1, 12));
  const decrement = () => setColumns(prev => Math.max(prev - 1, 1));

  return (
    <div className="dialog-overlay" role="dialog" aria-modal="true" aria-label="设置" onClick={onClose} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="dialog-content settings-dialog" role="document" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          {/* 头部 */}
          <div className="dialog-header">
            <div className="settings-header-title">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <title>设置图标</title>
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
              <h3>设置</h3>
            </div>
            <button type="button" className="dialog-close-btn" onClick={onClose} aria-label="关闭">
              <X size={18} />
            </button>
          </div>
          
          {/* 主体 */}
          <div className="dialog-body">
            {/* 列数设置卡片 */}
            <div className="settings-card">
              <div className="settings-card-icon">
                <Columns3 size={20} />
              </div>
              <div className="settings-card-content">
                <div className="settings-card-label">书签展示列数</div>
                <div className="settings-card-desc">调整仪表盘中书签卡片的列数布局</div>
              </div>
              <div className="settings-stepper">
                <button 
                  type="button" 
                  className="stepper-btn" 
                  onClick={decrement}
                  disabled={columns <= 1}
                  aria-label="减少列数"
                >
                  <Minus size={16} />
                </button>
                <span className="stepper-value">{columns}</span>
                <button 
                  type="button" 
                  className="stepper-btn" 
                  onClick={increment}
                  disabled={columns >= 12}
                  aria-label="增加列数"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* 列数预览指示条 */}
            <div className="settings-columns-preview" aria-label={`当前 ${columns} 列预览`}>
              {Array.from({ length: columns }, (_, i) => (
                <div key={`col-${columns}-${i}`} className="preview-col" />
              ))}
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="dialog-footer settings-footer">
            <button type="button" className="btn-settings-cancel" onClick={onClose}>取消</button>
            <button type="submit" className="btn-settings-save">保存设置</button>
          </div>
        </form>
      </div>
    </div>
  );
}
