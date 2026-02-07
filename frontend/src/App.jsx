import React, { useState, useRef, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import API from './utils/api';
import { useAuth } from './context/AuthContext.jsx';

// UI Components
import Header from './components/Header';
import Footer from './components/Footer'; // Import Footer
import StatsBar from './components/StatsBar';
import ResultGroup from './components/ResultGroup';
import Toolbar from './components/Toolbar';
import CategoryManager from './components/CategoryManager';
import Login from './pages/Login';
import Register from './pages/Register';

// Utils
import { DEFAULT_CATEGORIES, processUrls, cleanData } from './utils/categories';
import { readExcelFile, readMasterExcel, generateSmartExcel } from './utils/excelUtils';
import { FaDownload, FaFilter, FaMagic, FaFileExcel, FaSpinner, FaDatabase, FaPlus } from 'react-icons/fa';

function App() {
  const { token, loading, user } = useAuth();
  
  // State
  const [inputText, setInputText] = useState('');
  const [results, setResults] = useState({});
  const [masterData, setMasterData] = useState({});
  const [filter, setFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Config
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [options, setOptions] = useState({ removeDuplicates: true, trimParams: false });
  const [showManager, setShowManager] = useState(false);

  // Refs
  const rawFileRef = useRef(null);
  const masterFileRef = useRef(null);

  // --- UPDATED: FETCH INVENTORY & CATEGORIES FROM MONGODB ---
  useEffect(() => {
    const fetchData = async () => {
        if (!token) return;
        try {
            // 1. Fetch Inventory
            const invRes = await API.get('/inventory');
            const organized = {};
            invRes.data.forEach(item => {
                if (!organized[item.categoryId]) organized[item.categoryId] = [];
                organized[item.categoryId].push(item.url);
            });
            setMasterData(organized);

            // 2. NEW: Fetch Custom Categories if they exist
            const storedUser = JSON.parse(localStorage.getItem('user'));
            if (storedUser && storedUser.customCategories?.length > 0) {
                setCategories(storedUser.customCategories);
            }
        } catch (e) { console.error("Cloud sync failed"); }
    };
    fetchData();
  }, [token]);

  // 1. Logic to Process Input Text + SYNC TO MONGODB
  const handleSeparate = async () => {
    if (!inputText.trim()) return;
    const rawUrlArray = inputText.split(/\r?\n/);
    const cleanedUrls = cleanData(rawUrlArray, options);
    const res = processUrls(cleanedUrls, categories);
    setResults(res);

    // --- NEW: SYNC TO DATABASE ---
    try {
        const itemsToSync = [];
        Object.keys(res).forEach(catId => {
            res[catId].forEach(url => {
                itemsToSync.push({ url, categoryId: catId });
            });
        });
        if (itemsToSync.length > 0) {
            await API.post('/inventory', { items: itemsToSync });
        }
    } catch (e) { console.error("Failed to save to cloud"); }
  };

  const handleReset = () => {
    if (window.confirm("Reset everything?")) {
      setInputText('');
      setResults({});
      setMasterData({});
    }
  };

  const handleDownloadExcel = () => {
    generateSmartExcel(results, masterData, categories);
  };

  // Stats calculation remains same...
  const totalNew = Object.values(results).flat().length;
  const totalOld = Object.values(masterData).flat().length;
  const otherCount = results['other']?.length || 0;
  const categorizedCount = totalNew - otherCount;

  if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Workspace...</div>;

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route path="/" element={
        token ? (
          <div className="app-container">
            <Header />

            <main className="main-content">
              <div style={{ marginBottom: '32px', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2.5rem', marginBottom: '8px', fontWeight: 900, color: 'var(--ah-dark)', letterSpacing: '-1.5px' }}>Member Workspace</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Your categorized URLs are automatically synced to your cloud account.</p>
              </div>

              {showManager && (
    <CategoryManager 
      categories={categories} 
      setCategories={setCategories} 
      onClose={() => setShowManager(false)} 
      // Ensure user state is updated locally after sync
      onSyncSuccess={() => {
        const updatedUser = { ...user, customCategories: categories };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }}
    />
)}

              {/* Step 1: Master File Info */}
              <div className="card" style={{ padding: '20px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: totalOld > 0 ? '#F0F9FF' : 'white' }}>
                  <div>
                      <h4 style={{marginBottom: '4px'}}>Master Cloud Inventory</h4>
                      <p style={{fontSize: '13px', color: 'var(--text-muted)'}}>
                          {totalOld > 0 ? `Currently monitoring ${totalOld} links in your database.` : "Your database is empty. Start processing URLs below."}
                      </p>
                  </div>
                  <div style={{ color: 'var(--ah-blue)', fontSize: '11px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <div style={{ width: '8px', height: '8px', background: 'var(--success)', borderRadius: '50%' }}></div> LIVE SYNC ACTIVE
                  </div>
              </div>

              {/* Step 2: Raw Input */}
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <Toolbar options={options} setOptions={setOptions} onReset={handleReset} onConfigure={() => setShowManager(!showManager)} />
                <div style={{ padding: '20px' }}>
                  <textarea value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder={`Paste NEW links here...`} rows={6} style={{ marginBottom: '16px' }} />
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button className="btn-primary" onClick={handleSeparate}><FaMagic /> Process & Sync</button>
                    <div style={{ marginLeft: 'auto' }}>
                       <button className="btn-success" onClick={handleDownloadExcel} disabled={totalNew === 0 && totalOld === 0} style={{ backgroundColor: '#217346', color: 'white' }}>
                        <FaFileExcel /> Export Merged Report
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* RESULTS PREVIEW */}
              {totalNew > 0 && (
                <div style={{ marginTop: '40px' }}>
                  <StatsBar totalUrls={totalNew} categorizedCount={categorizedCount} otherCount={otherCount} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '1.2rem' }}>New Batch Results</h3>
                    <div style={{ position: 'relative', width: '250px' }}>
                      <FaFilter style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
                      <input type="text" placeholder="Filter categories..." value={filter} onChange={(e) => setFilter(e.target.value)} style={{ paddingLeft: '32px' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
                    <div>
                      <h4 style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '16px' }}>Categorized Links</h4>
                      {categories.filter(cat => cat.label.toLowerCase().includes(filter.toLowerCase())).map(cat => (
                          <ResultGroup key={cat.id} id={cat.id} label={cat.label} urls={results[cat.id] || []} onCopy={(txt) => navigator.clipboard.writeText(txt)} />
                      ))}
                    </div>
                    <div>
                      <h4 style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '16px' }}>Uncategorized</h4>
                      <ResultGroup id="other" label="Other / Unmatched" urls={results['other'] || []} onCopy={(txt) => navigator.clipboard.writeText(txt)} />
                    </div>
                  </div>
                </div>
              )}
            </main>
            <Footer />
          </div>
        ) : (
          <Navigate to="/login" />
        )
      } />
    </Routes>
  );
}

export default App;