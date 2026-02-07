import React, { useState } from 'react';
import { Plus, X, Save, Cloud } from 'lucide-react';
import API from '../utils/api';

const CategoryManager = ({ categories, setCategories, onClose, onSyncSuccess }) => {
  const [newLabel, setNewLabel] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const handleAdd = () => {
    if (!newLabel.trim()) return;
    const id = newLabel.toLowerCase().replace(/[^a-z0-9]/g, '');
    const newCat = { id, label: newLabel.trim() };
    setCategories([...categories, newCat]);
    setNewLabel('');
  };

  const handleRemove = (id) => {
    setCategories(categories.filter(c => c.id !== id));
  };

  const syncToCloud = async () => {
    setIsSyncing(true);
    try {
      await API.put('/auth/categories', { categories });
      if (onSyncSuccess) onSyncSuccess();
      alert("Rules synced to your account!");
    } catch (err) {
      alert("Failed to sync rules.");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="card" style={{ marginBottom: '24px', padding: '0', border: '1px solid var(--ah-blue)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Cloud size={18} color="var(--ah-blue)" /> Category Configuration
        </h3>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
          <X size={18} />
        </button>
      </div>

      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <input 
            type="text" 
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Add new segment (e.g. /shop/)"
            style={{ flex: 1, height: '42px', fontFamily: 'var(--font-mono)' }}
            onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
          />
          <button className="btn-secondary" onClick={handleAdd} style={{ height: '42px' }}>
            <Plus size={16} /> Add Rule
          </button>
          <button 
            className="btn-primary" 
            onClick={syncToCloud} 
            disabled={isSyncing}
            style={{ height: '42px', background: 'var(--ah-blue)', borderColor: 'var(--ah-blue)' }}
          >
            <Save size={16} /> {isSyncing ? 'Syncing...' : 'Save to Cloud'}
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {categories.map((cat) => (
            <div key={cat.id} style={{ 
              background: 'white', border: '1px solid var(--border)', borderRadius: '6px', 
              padding: '6px 12px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' 
            }}>
              <code style={{ color: 'var(--ah-blue)', fontWeight: 'bold' }}>{cat.label}</code>
              <X 
                size={14} 
                style={{ cursor: 'pointer', color: '#97A0AF' }} 
                onClick={() => handleRemove(cat.id)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;