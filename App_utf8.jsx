import React, { useState, useEffect } from 'react';
import * as LucideIcons from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, onSnapshot, getDocs, deleteDoc } from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';

// โ ๏ธ เธเธณเธฅเธดเธเธเน Web App (GAS) เน€เธ”เธดเธกเธกเธฒเนเธชเน เน€เธเธทเนเธญเนเธซเนเธฃเธฐเธเธเธขเธฑเธเธเธเธชเธฑเนเธเธชเนเธเธญเธตเน€เธกเธฅเนเธ”เน
const API_URL = "https://script.google.com/macros/s/AKfycbwBQhA-5eDK6N_ZozhyQ_jqO7KWb04eWRXnLk-Ce1gTSb7f8HCMjkrmLzfFySRrxwKQ/exec";

// โ ๏ธ เธเธณ Firebase Config เธเธญเธเธเธธเธ“เธกเธฒเธงเธฒเธเธ—เธฑเธเธ—เธตเนเธเธตเน
const customFirebaseConfig = {
  apiKey: "AIzaSyBm8N8zQOL4PjokH0qebzGhTVQBOUXZhnk",
  authDomain: "millenium-371db.firebaseapp.com",
  projectId: "millenium-371db",
  storageBucket: "millenium-371db.firebasestorage.app",
  messagingSenderId: "632659139922",
  appId: "1:632659139922:web:44bc7972c2dc8eb169ae8b"
};

// --- เธเธฒเธฃเธ•เธฑเนเธเธเนเธฒ Firebase ---
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : customFirebaseConfig;
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const getColRef = (colName) => {
    const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
    return collection(db, 'artifacts', appId, 'public', 'data', colName);
};
const getDocRef = (colName, docId) => {
    const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
    return doc(db, 'artifacts', appId, 'public', 'data', colName, String(docId));
};

// --- เธชเนเธ•เธฅเนเนเธฅเธฐเธเธญเธเธ•เน (Global Styles) ---
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&display=swap');
    * { font-family: 'Prompt', sans-serif; }
    .hide-scrollbar::-webkit-scrollbar { display: none; }
    .animate-in { animation: fadeIn 0.2s ease-out forwards; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes spin { 100% { transform: rotate(360deg); } }
    @media print {
      body { background-color: white !important; -webkit-print-color-adjust: exact; }
      #app-main { display: none !important; }
      #print-area { display: block !important; padding: 20px; }
      @page { margin: 10mm; size: A4 portrait; }
      .print-break { page-break-inside: avoid; }
    }
  `}</style>
);

// --- เธเธฑเธเธเนเธเธฑเธเธเนเธงเธขเน€เธซเธฅเธทเธญเธ•เนเธฒเธเน ---
const REQ_TYPES = ['SVC', 'ICSC', 'เธเธเธ—./เธเธเธ.LH', 'เธเธนเนเธเธงเธเธเธธเธกเธเธฒเธ', 'CEM'];
const THEME = { primary: '#0f2e4a', secondary: '#bca374', danger: '#dc3545', success: '#28a745' };

const Icon = ({ name, size = 24, color = "currentColor", className = "" }) => {
  const iconName = Object.keys(LucideIcons).find(k => k.toLowerCase() === name.toLowerCase().replace(/[-_]/g, ''));
  const Comp = LucideIcons[iconName] || LucideIcons.CircleCheck;
  return <Comp size={size} color={color} className={className} />;
};

const getCleanVal = (r, keys) => {
  for (let k in r) {
    const cln = String(k).replace(/[\s\(\)\[\]\-]/g, '').toLowerCase();
    for (let key of keys) if (cln === String(key).replace(/[\s\(\)\[\]\-]/g, '').toLowerCase() && r[k] !== undefined && r[k] !== '') return r[k]; 
  }
  return null;
};

const getTStr = () => new Date().toISOString().split('T')[0];
const getMStr = () => getTStr().slice(0, 7);
const fDate = (ds) => { if (!ds) return ''; const d = new Date(ds); return isNaN(d.getTime()) ? String(ds) : d.toLocaleDateString('th-TH', { year:'numeric', month:'short', day:'numeric' }); };
const pYMD = (v) => { if(!v) return ''; const d = new Date(v); return isNaN(d.getTime()) ? String(v).trim().substring(0,10) : `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const parseTimeForInput = (timeStr) => { if (!timeStr) return "17:30"; const m = String(timeStr).match(/^(\d{1,2}):(\d{2})/); return m ? `${m[1].padStart(2, '0')}:${m[2]}` : "17:30"; };
const downloadCSV = (data, filename) => { if(!data || !data.length) return alert('เนเธกเนเธกเธตเธเนเธญเธกเธนเธฅ'); const keys = Array.from(new Set(data.flatMap(Object.keys))); const csv = [ keys.join(','), ...data.map(r => keys.map(k => `"${String(r[k]||'').replace(/"/g, '""')}"`).join(',')) ].join('\n'); const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = filename; link.click(); };

const SimplePieChart = ({ data, title }) => {
  let cP = 0; const t = data.reduce((s, i) => s + i.value, 0); const getC = (p) => [Math.cos(2*Math.PI*p), Math.sin(2*Math.PI*p)];
  return (
    <div className="flex flex-col items-center w-full">
      <h3 className="text-sm font-bold mb-4 text-[#0f2e4a]">{title}</h3>
      {t === 0 ? <div className="w-32 h-32 rounded-full border-4 flex items-center justify-center text-xs text-gray-400">เนเธกเนเธกเธตเธเนเธญเธกเธนเธฅ</div> : 
      <svg viewBox="-1 -1 2 2" className="w-32 h-32 -rotate-90">
        {data.map((s, i) => { 
          if(s.value===0) return null; const [sX, sY] = getC(cP); cP += s.value/t; const [eX, eY] = getC(cP); 
          if(s.value===t) return <circle key={i} cx="0" cy="0" r="1" fill={s.color} />; 
          return <path key={i} d={`M ${sX} ${sY} A 1 1 0 ${s.value/t>0.5?1:0} 1 ${eX} ${eY} L 0 0`} fill={s.color}><title>{s.name}: {s.value}</title></path>; 
        })}
        <circle cx="0" cy="0" r="0.6" fill="white" />
      </svg>}
      <div className="flex flex-wrap justify-center gap-3 mt-4 text-xs">{data.map((item, i)=><div key={i} className="flex items-center"><span className="w-3 h-3 rounded-full mr-1" style={{backgroundColor: item.color}}></span>{item.name} ({item.value})</div>)}</div>
    </div>
  );
};

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  
  const [tasks, setTasks] = useState([]);
  const [informs, setInforms] = useState([]);
  const [sets, setSets] = useState({ areas: [], projects: [], jobTypes: [], locations: [], emails: [], slas: [], overdueTime: '17:30', lateWorkOrderHours: 24 });
  
  const [gFilt, setGilt] = useState({ area: 'เธ—เธฑเนเธเธซเธกเธ”', project: 'เธ—เธฑเนเธเธซเธกเธ”', month: getMStr(), status: 'เธ—เธฑเนเธเธซเธกเธ”', date: getTStr() });
  const [setUnlk, setSetUnlk] = useState(false);
  const [pwd, setPwd] = useState('');
  const [sInp, setSInp] = useState({ jobTypes: '', locations: '', areas: '', projects: '', projArea: '', slas: '', slaDays: '' });
  
  const [emForm, setEmForm] = useState({ email: '', selectedProjs: [] });

  const [iTab, setITab] = useState('form');
  const [iMod, setIMod] = useState({ isOpen: false, type: '', id: null, val: '' });
  const [infView, setInfView] = useState(null); 
  const [tMod, setTMod] = useState(false);
  const [eTask, setETask] = useState(null);
  const [sRsn, setSReason] = useState('');
  const [showStartReason, setShowStartReason] = useState(false);
  const [sMod, setSMod] = useState({ isOpen: false, taskId: null, type: '', reason: '', workOrderNo: '', noWO: false, forceWO: false, isOverdue: false, overdueReason: '' });
  const [cPop, setCPop] = useState({ isOpen: false, date: null, tasks: [] });
  const [oPop, setOPop] = useState({isOpen: false, tasks: []});
  const [rCfg, setRConfig] = useState({ type: 'month', val: getMStr(), area: 'เธ—เธฑเนเธเธซเธกเธ”', project: 'เธ—เธฑเนเธเธซเธกเธ”' });

  const [taskForm, setTaskForm] = useState({ receivedDate: getTStr(), details: '', requester: '', slaCategory: '', project: '', area: '', startDate: getTStr(), endDate: getTStr() });
  const [informForm, setInformForm] = useState({ date: getTStr(), requesterName: '', phone: '', project: '', area: '', jobType: '', location: '', details: '' });

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) { console.error("Auth Error:", error); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    
    const unsubTasks = onSnapshot(getColRef('Tasks'), (snap) => {
      const arr = []; snap.forEach(d => arr.push(d.data())); setTasks(arr);
    }, console.error);

    const unsubInfs = onSnapshot(getColRef('InformJobs'), (snap) => {
      const arr = []; snap.forEach(d => arr.push(d.data())); setInforms(arr);
    }, console.error);

    const unsubSets = onSnapshot(getDocRef('Settings', 'main'), (doc) => {
      if (doc.exists()) {
          const d = doc.data();
          setSets({
              areas: d.areas || [],
              projects: d.projects || [],
              jobTypes: d.jobTypes || [],
              locations: d.locations || [],
              emails: d.emails || [],
              slas: d.slas || [],
              overdueTime: d.overdueTime || '17:30',
              lateWorkOrderHours: d.lateWorkOrderHours || 24
          });
      }
      setLoading(false);
    }, console.error);

    return () => { unsubTasks(); unsubInfs(); unsubSets(); };
  }, [user]);

  useEffect(() => {
    if (!user || tasks.length === 0) return;
    const today = getTStr();
    let updates = [];

    tasks.forEach(t => {
      let currentStatus = t.overdueStatus || 'เธเธเธ•เธด';
      let needsUpdate = false;

      if (t.status === 'เธเธเธเธฒเธ' && !t.workOrderNo && t.completedDate) {
         const diffTime = new Date(today).getTime() - new Date(t.completedDate).getTime();
         const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
         if (diffDays > 3 && currentStatus !== 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ') {
             currentStatus = 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ';
             needsUpdate = true;
         }
      } 
      else if (t.status !== 'เธเธเธเธฒเธ' && t.status !== 'เธขเธเน€เธฅเธดเธ') {
         if (chkOvdTimeAware(t, today) && currentStatus !== 'เน€เธเธดเธเธเธณเธซเธเธ”' && currentStatus !== 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ') {
             currentStatus = 'เน€เธเธดเธเธเธณเธซเธเธ”';
             needsUpdate = true;
         }
      }

      if (needsUpdate) updates.push({ ...t, overdueStatus: currentStatus });
    });

    if (updates.length > 0) {
      updates.forEach(u => saveD('task', u));
    }
  }, [tasks, user]);

  const saveD = async (t, d) => {
    if (!user) return;
    try {
      if (t === 'task') await setDoc(getDocRef('Tasks', d.id), d);
      else if (t === 'informJob') await setDoc(getDocRef('InformJobs', d.id), d);
      else if (t === 'settings') await setDoc(getDocRef('Settings', 'main'), d);
      
      fetch(API_URL, { 
        method: "POST", mode: "no-cors", 
        headers: { "Content-Type": "text/plain;charset=utf-8" }, 
        body: JSON.stringify({ type: t, data: d }) 
      }).catch(()=>{});

    } catch (e) { console.error("Error saving data:", e); }
  };

  const getProjName = (str) => str ? String(str).split('|')[0] : '';
  const getProjArea = (str) => str ? String(str).split('|')[1] || '' : '';
  const getTargetEms = (projName) => (sets.emails || []).filter(e => {
      const p = e.split('|'); if(p.length < 2) return true;
      const pjList = p[1].split(','); 
      const cleanPjList = pjList.map(name => name.split('|')[0].trim());
      return cleanPjList.includes('เธ—เธฑเนเธเธซเธกเธ”') || cleanPjList.includes(projName.split('|')[0].trim());
  }).map(e => e.split('|')[0]);

  const getStdProj = (raw) => {
    if(!raw) return "เนเธกเนเธฃเธฐเธเธธ";
    const clean = String(raw).split('|')[0].replace(/[\s\-]/g, '').toLowerCase();
    const found = (sets.projects || []).find(p => getProjName(p).replace(/[\s\-]/g, '').toLowerCase() === clean);
    return found ? getProjName(found) : String(raw).split('|')[0].trim();
  };

  const runMigration = async () => {
    const confirmCode = prompt('โ ๏ธ เธเธดเธกเธเน "MIGRATE" เน€เธเธทเนเธญเธ”เธนเธ”เธเนเธญเธกเธนเธฅเธเธฒเธ Google Sheets เน€เธเนเธฒเธชเธนเน Firebase');
    if (confirmCode !== 'MIGRATE') return;
    
    setLoading(true);
    try {
        const ts = Date.now(); 
        const [tR, iR, sR] = await Promise.all([ fetch(`${API_URL}?sheet=Tasks&t=${ts}`), fetch(`${API_URL}?sheet=InformJobs&t=${ts}`), fetch(`${API_URL}?sheet=Settings&t=${ts}`) ]);
        const [tD, iD, sD] = await Promise.all([tR.json(), iR.json(), sR.json()]);
        
        const promises = [];

        if(Array.isArray(tD) && !tD.error) {
            tD.forEach(r => {
                const t = { 
                  id: getCleanVal(r,['id','เธฃเธซเธฑเธชเธเธฒเธ']), details: getCleanVal(r,['details','เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธเธฒเธ','เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”']), 
                  requester: getCleanVal(r,['requester','เธเธนเนเนเธเนเธ']), project: getCleanVal(r,['project','เนเธเธฃเธเธเธฒเธฃ']), 
                  area: getCleanVal(r,['area','เธเธทเนเธเธ—เธตเน']), receivedDate: pYMD(getCleanVal(r,['receiveddate','เธงเธฑเธเธ—เธตเนเธฃเธฑเธเน€เธฃเธทเนเธญเธ'])), 
                  slaCategory: getCleanVal(r,['slacategory','เธซเธกเธงเธ”sla','sla'])||'', startDate: pYMD(getCleanVal(r,['startDate','เน€เธฃเธดเนเธกเธเธฒเธ'])), 
                  endDate: pYMD(getCleanVal(r,['endDate','เธเธณเธซเธเธ”เน€เธชเธฃเนเธ'])), status: getCleanVal(r,['status','เธชเธ–เธฒเธเธฐ'])||'เธญเธขเธนเนเธฃเธฐเธซเธงเนเธฒเธเธ”เธณเน€เธเธดเธเธเธฒเธฃ', 
                  completedDate: pYMD(getCleanVal(r,['completedDate','เธงเธฑเธเธ—เธตเนเธเธเธเธฒเธเธเธฃเธดเธ'])), cancelReason: getCleanVal(r,['cancelReason','เน€เธซเธ•เธธเธเธฅเธขเธเน€เธฅเธดเธ']), 
                  overdueStatus: getCleanVal(r,['overduestatus','เธชเธ–เธฒเธเธฐเธเธงเธฒเธกเธฅเนเธฒเธเนเธฒ'])||'เธเธเธ•เธด', workOrderNo: getCleanVal(r,['workorderno','เน€เธฅเธเธ—เธตเนเนเธเธเธฒเธ','เน€เธฅเธเนเธเธเธฒเธ','เนเธเธเธฒเธ'])||'', 
                  billingStatus: getCleanVal(r,['billingstatus','เธชเธ–เธฒเธเธฐเน€เธเธดเธ'])||'เธฃเธญเธชเนเธเน€เธเธดเธ', billingMonth: extM(getCleanVal(r,['billingmonth','เน€เธ”เธทเธญเธเธ—เธตเนเน€เธเธดเธ'])) 
                };
                if(t.id) promises.push(setDoc(getDocRef('Tasks', t.id), t));
            });
        }

        if(Array.isArray(iD) && !iD.error) {
            iD.forEach(r => {
                const t = { 
                    id: getCleanVal(r,['id','เธฃเธซเธฑเธชเธญเนเธฒเธเธญเธดเธ']), date: pYMD(getCleanVal(r,['date','เธงเธฑเธเธ—เธตเน'])), 
                    requesterName: getCleanVal(r,['requesterName','เธเธนเนเนเธเนเธ']), phone: getCleanVal(r,['phone','เน€เธเธญเธฃเนเธ•เธดเธ”เธ•เนเธญ']), 
                    project: String(getCleanVal(r,['project','เนเธเธฃเธเธเธฒเธฃ'])||'').trim(), jobType: getCleanVal(r,['jobType','เธเธฃเธฐเน€เธ เธ—เธเธฒเธ']), 
                    location: getCleanVal(r,['location','เธชเธ–เธฒเธเธ—เธตเน','เธเธฃเธดเน€เธงเธ“']), details: getCleanVal(r,['details','เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธเธฑเธเธซเธฒ','เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”','เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธเธฒเธ','เธเธฑเธเธซเธฒ'])||'-', 
                    status: getCleanVal(r,['status','เธชเธ–เธฒเธเธฐ'])||'เธฃเธญเธ”เธณเน€เธเธดเธเธเธฒเธฃ', informNo: getCleanVal(r,['informno','เน€เธฅเธinform','เน€เธฅเธเธ—เธตเนเนเธเธเธฒเธ'])||'', 
                    cancelReason: getCleanVal(r,['cancelReason','เน€เธซเธ•เธธเธเธฅเธขเธเน€เธฅเธดเธ']), area: String(getCleanVal(r,['area','เธเธทเนเธเธ—เธตเน'])||'').trim()
                };
                if(t.id) promises.push(setDoc(getDocRef('InformJobs', t.id), t));
            });
        }

        if(Array.isArray(sD) && !sD.error) {
            const s = { areas:[], projects:[], jobTypes:[], locations:[], emails:[], slas:[], overdueTime:'17:30', lateWorkOrderHours:24 };
            sD.forEach((r,i) => { 
                if(i===0){ s.overdueTime=parseTimeForInput(r.overdueTime); s.lateWorkOrderHours=r.lateWorkOrderHours||24; } 
                if(r.areas)s.areas.push(String(r.areas).trim()); if(r.projects)s.projects.push(String(r.projects).trim());
                if(r.jobTypes)s.jobTypes.push(String(r.jobTypes).trim()); if(r.locations)s.locations.push(String(r.locations).trim()); 
                if(r.emails)s.emails.push(String(r.emails).trim()); if(r.slas)s.slas.push(String(r.slas).trim());
            });
            promises.push(setDoc(getDocRef('Settings', 'main'), s));
        }

        await Promise.all(promises);
        alert('๐ เนเธญเธเธขเนเธฒเธขเธเนเธญเธกเธนเธฅเธเธฒเธ Google Sheet เน€เธเนเธฒ Firebase เธชเธณเน€เธฃเนเธเนเธฅเนเธง!');
    } catch(e) {
        alert('เน€เธเธดเธ”เธเนเธญเธเธดเธ”เธเธฅเธฒเธ”เนเธเธเธฒเธฃเธ”เธนเธ”เธเนเธญเธกเธนเธฅ: ' + e.message);
    }
    setLoading(false);
  };

  const chkOvdTimeAware = (t, rD = getTStr()) => { 
    if (!t.endDate || t.status === 'เธขเธเน€เธฅเธดเธ') return false; 
    if (t.status === 'เธเธเธเธฒเธ') return (t.completedDate || '') > t.endDate; 
    if (rD > t.endDate) return true;
    if (rD === t.endDate) {
      const now = new Date(), cH = now.getHours(), cM = now.getMinutes();
      const tP = (sets.overdueTime || "17:30").split(":");
      const tH = parseInt(tP[0] || 17), tM = parseInt(tP[1] || 30);
      if (cH > tH || (cH === tH && cM >= tM)) return true;
    }
    return false; 
  };

  const isTaskOvd = (t, checkDate = getTStr()) => {
    if (t.overdueStatus === 'เน€เธเธดเธเธเธณเธซเธเธ”' || t.overdueStatus === 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ') return true;
    if (t.status !== 'เธเธเธเธฒเธ' && t.status !== 'เธขเธเน€เธฅเธดเธ') return chkOvdTimeAware(t, checkDate);
    return false;
  };

  const handleClearData = async () => {
    const confirmCode = prompt('โ ๏ธ เธเธดเธกเธเนเธฃเธซเธฑเธช "1312" เน€เธเธทเนเธญเธขเธทเธเธขเธฑเธเธเธฒเธฃเธฅเนเธฒเธเธเนเธญเธกเธนเธฅเธ—เธฑเนเธเธซเธกเธ”เนเธ Firebase:');
    if (confirmCode !== '1312') return;
    setLoading(true);
    try {
        const tasksSnap = await getDocs(getColRef('Tasks'));
        const infSnap = await getDocs(getColRef('InformJobs'));
        const promises = [];
        tasksSnap.forEach(d => promises.push(deleteDoc(d.ref)));
        infSnap.forEach(d => promises.push(deleteDoc(d.ref)));
        await Promise.all(promises);
        
        fetch(API_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: 'clearData', data: {} }) }).catch(()=>{});
        alert('เธฅเนเธฒเธเธเนเธญเธกเธนเธฅเธชเธณเน€เธฃเนเธ!'); 
    } catch(e) { alert(e.message); } 
    finally { setLoading(false); }
  };

  const testEmailSystem = () => { window.open(`${API_URL}?action=testEmail`, '_blank'); };
  const forceScanRealTasks = () => { if(!window.confirm('เธฃเธฐเธเธเธเธฐเธชเธฑเนเธเนเธซเนเธซเธฅเธฑเธเธเนเธฒเธเธเธงเธฒเธ”เธ•เธฃเธงเธเธเธฒเธเธ—เธตเนเน€เธเธดเธเธเธณเธซเธเธ”เธ—เธฑเนเธเธซเธกเธ”เนเธฅเธฐเธขเธดเธเธญเธตเน€เธกเธฅเนเธเนเธเน€เธ•เธทเธญเธ "เธเธญเธเธเธฃเธดเธ" เธ—เธฑเธเธ—เธต เธขเธทเธเธขเธฑเธเธซเธฃเธทเธญเนเธกเน?')) return; fetch(API_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: 'forceCheckAlerts', data: {} }) }).catch(()=>{}); alert('เธชเนเธเธเธณเธชเธฑเนเธเธ•เธฃเธงเธเธชเธญเธเนเธเธขเธฑเธเธฃเธฐเธเธเน€เธฃเธตเธขเธเธฃเนเธญเธขเนเธฅเนเธง เนเธเธฃเธ”เธฃเธญเธเธฃเธฐเธกเธฒเธ“ 10-30 เธงเธดเธเธฒเธ—เธต เนเธฅเธฐเน€เธเธดเธ”เธซเธเนเธฒ Google Sheets เนเธ–เธ "SystemLogs" เน€เธเธทเนเธญเธ”เธนเธเธฅเธเธฒเธฃเธชเนเธเธเธเธฃเธฑเธ'); };
  const installTrigger = async () => { setLoading(true); try { await fetch(API_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: 'setupTrigger', data: {} }) }); alert('เธ•เธดเธ”เธ•เธฑเนเธเธฃเธฐเธเธเนเธเนเธเน€เธ•เธทเธญเธเธญเธฑเธ•เนเธเธกเธฑเธ•เธดเน€เธฃเธตเธขเธเธฃเนเธญเธข'); } catch(e) {} finally { setLoading(false); } };

  const openTaskModal = (task = null) => {
      setETask(task);
      setSReason('');
      setShowStartReason(false);
      if (task) {
          setTaskForm({ receivedDate: task.receivedDate, details: task.details, requester: task.requester, slaCategory: task.slaCategory || '', project: getStdProj(task.project), area: task.area, startDate: task.startDate, endDate: task.endDate });
      } else {
          setTaskForm({ receivedDate: getTStr(), details: '', requester: '', slaCategory: '', project: '', area: '', startDate: getTStr(), endDate: getTStr() });
      }
      setTMod(true);
  };

  const subT = (e) => {
    e.preventDefault(); 
    let det = taskForm.details, ePl = null;
    const proj = taskForm.project;
    
    if(eTask && eTask.startDate !== taskForm.startDate) {
      if(!sRsn) return alert('เนเธเธฃเธ”เธฃเธฐเธเธธเน€เธซเธ•เธธเธเธฅเธ—เธตเนเน€เธเธฅเธตเนเธขเธเธงเธฑเธเน€เธฃเธดเนเธกเธเธฒเธ');
      det += `\n[เน€เธเธฅเธตเนเธขเธเธงเธฑเธเน€เธฃเธดเนเธก: ${sRsn}]`; ePl = { action: 'เธเธญเน€เธเธฅเธตเนเธขเธเธงเธฑเธเน€เธฃเธดเนเธกเธเธฒเธ', reason: sRsn, emails: getTargetEms(proj), project: proj, details: det };
    }
    
    const slaCat = taskForm.slaCategory;
    if (slaCat) {
      const slaLimitObj = (sets.slas || []).find(s => getProjName(s) === slaCat);
      if (slaLimitObj) {
        const limitDays = parseInt(getProjArea(slaLimitObj));
        const diffDays = Math.ceil((new Date(taskForm.endDate) - new Date(taskForm.startDate)) / (1000 * 60 * 60 * 24));
        if (diffDays > limitDays) {
           if(!window.confirm(`โ ๏ธ เธฃเธฐเธขเธฐเน€เธงเธฅเธฒเธ—เธณเธเธฒเธ ${diffDays} เธงเธฑเธ เน€เธเธดเธเธเธงเนเธฒ SLA เธเธญเธเธซเธกเธงเธ”เธเธฒเธเธเธตเน (${limitDays} เธงเธฑเธ)\nเธฃเธฐเธเธเธเธฐเธเธฑเธเธ—เธถเธเธเธฒเธเธ•เธฒเธกเธเธเธ•เธด เนเธ•เนเธเธฐเธชเนเธเธญเธตเน€เธกเธฅเนเธเนเธเธเธนเนเธ”เธนเนเธฅเนเธเธฃเธเธเธฒเธฃเธ—เธฑเธเธ—เธต! เธขเธทเธเธขเธฑเธเธซเธฃเธทเธญเนเธกเน?`)) return; 
           if(!ePl) ePl = { action: 'เธเธฑเธเธ—เธถเธเธเธฒเธเน€เธเธดเธเน€เธงเธฅเธฒ SLA', reason: `เธเธนเนเนเธเนเธเธ•เธฑเนเธเน€เธงเธฅเธฒเธ—เธณเธเธฒเธ ${diffDays} เธงเธฑเธ (เน€เธเธดเธ SLA เธ—เธตเนเธ•เธฑเนเธเนเธงเน ${limitDays} เธงเธฑเธ)`, emails: getTargetEms(proj), project: proj, details: det };
        }
      }
    }
    
    const tD = { 
      id: eTask?eTask.id:`JOB-${Date.now().toString().slice(-4)}`, details: det, requester: taskForm.requester, project: proj, area: taskForm.area, 
      receivedDate: taskForm.receivedDate, slaCategory: slaCat,
      startDate: taskForm.startDate, endDate: taskForm.endDate, status: eTask?eTask.status:'เธญเธขเธนเนเธฃเธฐเธซเธงเนเธฒเธเธ”เธณเน€เธเธดเธเธเธฒเธฃ', completedDate: eTask?eTask.completedDate:null, 
      cancelReason: eTask?eTask.cancelReason:null, workOrderNo: eTask?eTask.workOrderNo:'', billingStatus: eTask?eTask.billingStatus:'เธฃเธญเธชเนเธเน€เธเธดเธ', billingMonth: eTask?eTask.billingMonth:'' 
    };
    
    tD.overdueStatus = (eTask && (eTask.overdueStatus === 'เน€เธเธดเธเธเธณเธซเธเธ”' || eTask.overdueStatus === 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ')) ? eTask.overdueStatus : 'เธเธเธ•เธด'; 
    if(ePl) tD.emailAlert = ePl; saveD('task', tD); setTMod(false); setETask(null); setSReason(''); setShowStartReason(false);
  };

  const initSt = (id, val) => {
    const t = tasks.find(x => x.id === id);
    if(val === 'เธเธเธเธฒเธ') {
        const isOvd = t.overdueStatus === 'เน€เธเธดเธเธเธณเธซเธเธ”' || t.overdueStatus === 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ' || chkOvdTimeAware(t, getTStr());
        const isWaitingWO = t.status === 'เธเธเธเธฒเธ(เธฃเธญเนเธเธเธฒเธ)';
        setSMod({ isOpen: true, taskId: id, type: 'complete', reason: '', workOrderNo: t.workOrderNo || '', noWO: false, forceWO: isWaitingWO, isOverdue: isOvd, overdueReason: '' });
    }
    else { const nT = { ...t, status: val, completedDate: null }; nT.overdueStatus = (t.overdueStatus === 'เน€เธเธดเธเธเธณเธซเธเธ”' || t.overdueStatus === 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ') ? t.overdueStatus : 'เธเธเธ•เธด'; saveD('task', nT); }
  };

  const cfSt = () => {
    if (sMod.type === 'complete') {
      if (sMod.isOverdue && !sMod.overdueReason.trim()) return alert('เธเธฃเธธเธ“เธฒเธฃเธฐเธเธธเธชเธฒเน€เธซเธ•เธธเธ—เธตเนเธเธเธเธฒเธเธเนเธฒเธเธงเนเธฒเธเธณเธซเธเธ”');
      let cleanWo = '';
      if (!sMod.noWO) {
        const woRegex = /^[A-Za-z]{2}-\d{3}-\d{7}$/;
        cleanWo = sMod.workOrderNo.trim().toUpperCase();
        if (!woRegex.test(cleanWo)) return alert('เธฃเธนเธเนเธเธเน€เธฅเธเธ—เธตเนเนเธเธเธฒเธเนเธกเนเธ–เธนเธเธ•เนเธญเธ!\nเธ•เนเธญเธเน€เธเนเธ: เธญเธฑเธเธฉเธฃ 2 เธ•เธฑเธง - เน€เธฅเธ 3 เธ•เธฑเธง - เน€เธฅเธ 7 เธ•เธฑเธง\nเธ•เธฑเธงเธญเธขเนเธฒเธ: LH-123-1234567');
      }
      sMod.workOrderNo = cleanWo;
    }
    
    const t = tasks.find(x => x.id === sMod.taskId);
    if (t) {
        let nT = { ...t };
        if(sMod.type === 'cancel') { nT.status = 'เธขเธเน€เธฅเธดเธ'; nT.cancelReason = sMod.reason; nT.emailAlert = { action: 'เธขเธเน€เธฅเธดเธเธเธฒเธ', reason: sMod.reason, emails: getTargetEms(t.project), project: t.project, details: t.details }; }
        else if(sMod.type === 'complete') { 
            if (sMod.noWO) {
                nT.status = 'เธเธเธเธฒเธ(เธฃเธญเนเธเธเธฒเธ)';
                nT.completedDate = getTStr();
                if (sMod.isOverdue) nT.overdueReason = sMod.overdueReason;
                if (t.overdueStatus === 'เน€เธเธดเธเธเธณเธซเธเธ”' || t.overdueStatus === 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ' || chkOvdTimeAware(nT, getTStr()) || nT.completedDate > nT.endDate) { 
                    nT.overdueStatus = t.overdueStatus === 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ' ? 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ' : 'เน€เธเธดเธเธเธณเธซเธเธ”'; 
                    if (chkOvdTimeAware(nT, getTStr()) || nT.completedDate > nT.endDate) {
                        nT.emailAlert = { action: 'เธเธดเธ”เธเธฒเธเธฅเนเธฒเธเนเธฒเธเธงเนเธฒเธเธณเธซเธเธ”', reason: `เธเธดเธ”เธเธฒเธเน€เธงเธฅเธฒ ${new Date().toLocaleTimeString('th-TH')} เธ. (เน€เธฅเธขเน€เธงเธฅเธฒเธ•เธฑเธ”เน€เธเธ“เธ‘เนเธเธญเธเธงเธฑเธเธเธเธเธฒเธ)`, emails: getTargetEms(nT.project), project: nT.project, details: t.details }; 
                    }
                }
            } else {
                nT.status = 'เธเธเธเธฒเธ'; 
                nT.workOrderNo = sMod.workOrderNo; 
                
                if (t.status === 'เธเธเธเธฒเธ(เธฃเธญเนเธเธเธฒเธ)') {
                    const cDate = new Date(t.completedDate).getTime();
                    const nDate = new Date(getTStr()).getTime();
                    const daysDiff = (nDate - cDate) / (1000 * 3600 * 24);
                    if (daysDiff > 3) {
                        nT.lateWorkOrder = true;
                    }
                } else {
                    nT.completedDate = getTStr();
                    if (sMod.isOverdue) nT.overdueReason = sMod.overdueReason;
                    
                    if (t.overdueStatus === 'เน€เธเธดเธเธเธณเธซเธเธ”' || t.overdueStatus === 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ' || chkOvdTimeAware(nT, getTStr()) || nT.completedDate > nT.endDate) { 
                        nT.overdueStatus = t.overdueStatus === 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ' ? 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ' : 'เน€เธเธดเธเธเธณเธซเธเธ”'; 
                        if (chkOvdTimeAware(nT, getTStr()) || nT.completedDate > nT.endDate) {
                            nT.emailAlert = { action: 'เธเธดเธ”เธเธฒเธเธฅเนเธฒเธเนเธฒเธเธงเนเธฒเธเธณเธซเธเธ”', reason: `เธเธดเธ”เธเธฒเธเน€เธงเธฅเธฒ ${new Date().toLocaleTimeString('th-TH')} เธ. (เน€เธฅเธขเน€เธงเธฅเธฒเธ•เธฑเธ”เน€เธเธ“เธ‘เนเธเธญเธเธงเธฑเธเธเธเธเธฒเธ)`, emails: getTargetEms(nT.project), project: nT.project, details: t.details }; 
                        }
                    }
                }
            }
        }
        saveD('task', nT);
    }
    setSMod({ isOpen: false, taskId: null, type: '', reason: '', workOrderNo: '', noWO: false, forceWO: false, isOverdue: false, overdueReason: '' });
  };

  const upS = (k, v, arr=true) => { setSets(prev => { let nS = {...prev}; if(arr) { const val = (v || '').trim(); if(!val || (nS[k]||[]).includes(val)) return prev; nS[k] = [...(nS[k]||[]), val]; setSInp(p => ({...p, [k]:'', projArea:'', slaDays:''})); } else { nS[k] = v; } saveD('settings', nS); return nS; }); };
  const dlS = (k, v) => { setSets(prev => { let nS = {...prev, [k]: (prev[k]||[]).filter(x => x !== v)}; saveD('settings', nS); return nS; }); };
  const clearSList = (k) => { if(window.confirm('โ ๏ธ เธขเธทเธเธขเธฑเธเธเธฒเธฃเธฅเธเธเนเธญเธกเธนเธฅ "เธ—เธฑเนเธเธซเธกเธ”" เนเธเธซเธกเธงเธ”เธซเธกเธนเนเธเธตเนเนเธเนเธซเธฃเธทเธญเนเธกเน?')) { setSets(prev => { let nS = {...prev, [k]: []}; saveD('settings', nS); return nS; }); } };
  
  const toggleEmailProj = (projName) => {
     setEmForm(p => {
         const current = p.selectedProjs;
         if (current.includes(projName)) return { ...p, selectedProjs: current.filter(x => x !== projName) };
         if (projName === 'เธ—เธฑเนเธเธซเธกเธ”') return { ...p, selectedProjs: ['เธ—เธฑเนเธเธซเธกเธ”'] };
         const updated = current.filter(x => x !== 'เธ—เธฑเนเธเธซเธกเธ”');
         if (updated.length >= 15) { alert('เน€เธฅเธทเธญเธเนเธ”เนเธชเธนเธเธชเธธเธ” 15 เนเธเธฃเธเธเธฒเธฃเธเธฃเธฑเธ'); return p; }
         return { ...p, selectedProjs: [...updated, projName] };
     });
  };

  const addEmailMappingV2 = () => {
    const em = emForm.email.trim();
    if (!em || !em.includes('@')) return alert('เธเธฃเธธเธ“เธฒเธเธฃเธญเธเธญเธตเน€เธกเธฅเนเธซเนเธ–เธนเธเธ•เนเธญเธ');
    if (emForm.selectedProjs.length === 0) return alert('เธเธฃเธธเธ“เธฒเน€เธฅเธทเธญเธเนเธเธฃเธเธเธฒเธฃเธญเธขเนเธฒเธเธเนเธญเธข 1 เนเธเธฃเธเธเธฒเธฃ');
    
    let nEms = [...(sets.emails||[])];
    const idx = nEms.findIndex(x => x.startsWith(em + '|'));
    
    const projsStr = emForm.selectedProjs.join(',');
    if (idx > -1) { nEms[idx] = `${em}|${projsStr}`; } 
    else { nEms.push(`${em}|${projsStr}`); }
    
    setSets({...sets, emails: nEms}); saveD('settings', {...sets, emails: nEms}); 
    setEmForm({ email: '', selectedProjs: [] });
  };

  const rmEmailProj = (emStr, pRm) => { const parts = emStr.split('|'), em = parts[0]; let projs = parts[1].split(',').filter(x => x !== pRm); let nEms = (sets.emails||[]).filter(x => x !== emStr); if (projs.length > 0) nEms.push(`${em}|${projs.join(',')}`); saveD('settings', {...sets, emails: nEms}); };
  
  const subInf = (e) => { 
      e.preventDefault(); 
      if (!informForm.requesterName) return alert('เธเธฃเธธเธ“เธฒเธฃเธฐเธเธธเธเธทเนเธญเธเธนเนเนเธเนเธ');
      const fd = { ...informForm, id: `REQ-${Date.now().toString().slice(-4)}`, status: 'เธฃเธญเธ”เธณเน€เธเธดเธเธเธฒเธฃ', informNo: '', cancelReason: '' }; 
      saveD('informJob', fd); 
      alert('เธชเนเธเน€เธฃเธทเนเธญเธเน€เธฃเธตเธขเธเธฃเนเธญเธข'); 
      setInformForm({ date: getTStr(), requesterName: '', phone: '', project: '', area: '', jobType: '', location: '', details: '' }); 
      setITab('manage'); 
  };
  const cfInf = () => { const j = informs.find(x => x.id === iMod.id); if(j) { let n = {...j}; if(iMod.type === 'open'){ n.status = 'เน€เธเธดเธ” Inform Job เนเธฅเนเธง'; n.informNo = iMod.val; }else{ n.status = 'เธขเธเน€เธฅเธดเธ'; n.cancelReason = iMod.val; } saveD('informJob', n); } setIMod({ isOpen: false, type: '', id: null, val: '' }); };
  const moveGroup = (groupId, st) => { tasks.forEach(t => { const k = (t.workOrderNo||'').trim() ? `WO_${t.workOrderNo.trim()}` : `ID_${t.id}`; if (k === groupId && t.billingStatus !== st) { const nT = { ...t, billingStatus: st, billingMonth: st === 'เธชเนเธเน€เธเธดเธเนเธฅเนเธง' ? getMStr() : '' }; saveD('task', nT); } }); };
  
  const groupTasks = (tList) => { const grp = {}; const woRegex = /^[A-Za-z]{2}-\d{3}-\d{7}$/; tList.forEach(t => { const no = (t.workOrderNo||'').trim(); const isWO = woRegex.test(no); const k = isWO ? `WO_${no}` : `ID_${t.id}`; if (!grp[k]) grp[k] = { id: k, isWO: isWO, woNo: no, project: t.project, tasks: [] }; grp[k].tasks.push(t); }); return Object.values(grp); };
  const oDS = (e, groupId) => { e.dataTransfer.setData('groupId', groupId); }; const oDp = (e, st) => { e.preventDefault(); const gId = e.dataTransfer.getData('groupId'); if(gId) moveGroup(gId, st); };

  const GFBar = () => {
    if(tab === 'settings') return null;
    return (
      <div className="bg-white border-b px-4 md:px-6 py-3 flex flex-wrap gap-3 items-center text-sm shadow-sm z-10 sticky top-14">
        <span className="font-bold text-gray-500 mr-2"><Icon name="filter" size={16} className="inline mr-1"/> เธ•เธฑเธงเธเธฃเธญเธ:</span>
        {tab !== 'daily' ? <input type="month" value={gFilt.month} onChange={e=>setGilt({...gFilt, month: e.target.value})} className="border rounded px-3 py-1.5 outline-none bg-gray-50" /> : <input type="date" value={gFilt.date} onChange={e=>setGilt({...gFilt, date: e.target.value})} className="border rounded px-3 py-1.5 outline-none bg-gray-50" />}
        <select value={gFilt.area} onChange={e=>setGilt({...gFilt, area: e.target.value})} className="border rounded px-3 py-1.5 outline-none bg-gray-50"><option value="เธ—เธฑเนเธเธซเธกเธ”">เธ—เธธเธเธเธทเนเธเธ—เธตเน</option>{(sets.areas||[]).map(a=><option key={a}>{a}</option>)}</select>
        <select value={gFilt.project} onChange={e=>setGilt({...gFilt, project: e.target.value})} className="border rounded px-3 py-1.5 outline-none bg-gray-50"><option value="เธ—เธฑเนเธเธซเธกเธ”">เธ—เธธเธเนเธเธฃเธเธเธฒเธฃ</option>{(sets.projects||[]).map(p=><option key={p}>{getProjName(p)}</option>)}</select>
        {tab === 'inform' && iTab === 'manage' && <select value={gFilt.status} onChange={e=>setGilt({...gFilt, status: e.target.value})} className="border rounded px-3 py-1.5 outline-none bg-gray-50"><option value="เธ—เธฑเนเธเธซเธกเธ”">เธ—เธธเธเธชเธ–เธฒเธเธฐ</option><option value="เธฃเธญเธ”เธณเน€เธเธดเธเธเธฒเธฃ">เธฃเธญเธ”เธณเน€เธเธดเธเธเธฒเธฃ</option><option value="เน€เธเธดเธ” Inform Job เนเธฅเนเธง">เน€เธเธดเธ”เธเธฒเธเนเธฅเนเธง</option></select>}
      </div>
    );
  };

  const rDash = () => {
    const tS = getTStr(); const aT = tasks.filter(t => t.status !== 'เธขเธเน€เธฅเธดเธ' && (gFilt.area==='เธ—เธฑเนเธเธซเธกเธ”'||t.area===gFilt.area) && (gFilt.project==='เธ—เธฑเนเธเธซเธกเธ”'||t.project===gFilt.project));
    const dy = aT.filter(t => (tS >= t.startDate && tS <= t.endDate) || (t.status !== 'เธเธเธเธฒเธ' && chkOvdTimeAware(t, tS)));
    const mt = aT.filter(t => t.startDate && t.startDate.startsWith(gFilt.month));
    const ov = mt.filter(t => t.overdueStatus === 'เน€เธเธดเธเธเธณเธซเธเธ”' || t.overdueStatus === 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ' || chkOvdTimeAware(t, tS));
    
    const getChartData = (arr) => [
      {name:'เธเธเธเธฒเธ(เนเธเธเธณเธซเธเธ”)', value: arr.filter(t=>t.status==='เธเธเธเธฒเธ' && !(t.overdueStatus==='เน€เธเธดเธเธเธณเธซเธเธ”'||t.overdueStatus==='เธญเธญเธเนเธเธเธฒเธเธเนเธฒ'||chkOvdTimeAware(t,tS))).length, color:THEME.success},
      {name:'เธ”เธณเน€เธเธดเธเธเธฒเธฃ', value: arr.filter(t=>t.status!=='เธเธเธเธฒเธ' && !(t.overdueStatus==='เน€เธเธดเธเธเธณเธซเธเธ”'||t.overdueStatus==='เธญเธญเธเนเธเธเธฒเธเธเนเธฒ'||chkOvdTimeAware(t,tS))).length, color:THEME.secondary},
      {name:'เธฅเนเธฒเธเนเธฒ/เน€เธเธดเธเธเธณเธซเธเธ”', value: arr.filter(t=>t.overdueStatus==='เน€เธเธดเธเธเธณเธซเธเธ”'||t.overdueStatus==='เธญเธญเธเนเธเธเธฒเธเธเนเธฒ'||chkOvdTimeAware(t,tS)).length, color:THEME.danger}
    ];

    return (
      <div className="space-y-6 animate-in">
        <h2 className="text-xl font-bold text-[#0f2e4a] flex items-center"><Icon name="layoutDashboard" size={20} className="mr-2"/> เธ เธฒเธเธฃเธงเธก (เน€เธ”เธทเธญเธ {gFilt.month})</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{[{l:'เธเธฃเธดเธกเธฒเธ“เธเธฒเธเธฃเธงเธก', v:mt.length, i:'listTodo', c:THEME.primary}, {l:'เธเธฒเธเธงเธฑเธเธเธตเน', v:dy.length, i:'calendar', c:THEME.secondary}, {l:'เธเธฒเธเธฅเนเธฒเธเนเธฒ/เน€เธเธดเธเธเธณเธซเธเธ”', v:ov.length, i:'alertTriangle', c:THEME.danger, clk:true}].map((x,i) => (<div key={i} onClick={()=>x.clk && setOPop({isOpen:true, tasks:ov})} className={`bg-white p-6 rounded-xl shadow-sm border-l-[6px] flex justify-between items-center ${x.clk?'cursor-pointer hover:shadow-md border-red-500':'border-[#0f2e4a]'}`}><div><div className="text-xs text-gray-500 font-bold mb-1">{x.l} {x.clk && <span className="text-[9px] text-red-500 bg-red-50 px-1 rounded">(เธเธฅเธดเธเธ”เธน)</span>}</div><div className="text-3xl font-black">{x.v}</div></div><div className="p-3 bg-gray-50 rounded-full"><Icon name={x.i} size={24} color={x.c}/></div></div>))}</div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4"><div className="bg-white p-6 rounded-xl shadow-sm border"><SimplePieChart data={getChartData(dy)} title="เธชเธ–เธฒเธเธฐเธเธฒเธเธงเธฑเธเธเธตเน"/></div><div className="bg-white p-6 rounded-xl shadow-sm border"><SimplePieChart data={getChartData(mt)} title="เธชเธ–เธฒเธเธฐเน€เธ”เธทเธญเธเธเธตเน"/></div></div>
      </div>
    );
  };

  const rDail = () => {
    const tD = gFilt.date; const vT = tasks.filter(t => t.status !== 'เธขเธเน€เธฅเธดเธ' && (gFilt.area==='เธ—เธฑเนเธเธซเธกเธ”'||t.area===gFilt.area) && (gFilt.project==='เธ—เธฑเนเธเธซเธกเธ”'||t.project===gFilt.project) && ((tD >= t.startDate && tD <= t.endDate) || (t.status !== 'เธเธเธเธฒเธ' && chkOvdTimeAware(t, tD) && tD === getTStr())));
    return (
      <div className="space-y-4 animate-in">
        <div className="flex justify-between items-center"><h2 className="text-xl font-bold text-[#0f2e4a]">เธเธฒเธเธเธฃเธฐเธเธณเธงเธฑเธ</h2><button type="button" onClick={()=>openTaskModal()} className="bg-[#0f2e4a] text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center shadow-md"><Icon name="plus" size={16} className="mr-2"/> เน€เธเธดเนเธกเธเธฒเธ</button></div>
        <div className="bg-white rounded-xl shadow-sm border overflow-x-auto"><table className="w-full text-sm text-left"><thead className="bg-gray-50 border-b text-xs uppercase text-gray-500"><tr><th className="p-4">เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”</th><th className="p-4">เนเธเธฃเธเธเธฒเธฃ</th><th className="p-4">เธฃเธฐเธขเธฐเน€เธงเธฅเธฒ</th><th className="p-4">เธชเธ–เธฒเธเธฐ</th><th className="p-4 text-center">เธเธฑเธ”เธเธฒเธฃ</th></tr></thead><tbody>{vT.map(t => { const od = chkOvdTimeAware(t, tD); return (<tr key={t.id} className="border-b hover:bg-gray-50"><td className="p-4"><div className="font-medium">{t.details}</div><div className="text-[10px] text-gray-400 mt-1 flex gap-1 items-center"><span>{t.id} | {t.requester}</span>{t.workOrderNo && <span className="bg-blue-50 text-blue-600 px-1 rounded">WO:{t.workOrderNo}</span>}{t.overdueStatus==='เน€เธเธดเธเธเธณเธซเธเธ”' && <span className="text-red-500 px-1 border border-red-200 rounded">{t.overdueStatus}</span>}</div></td><td className="p-4 font-bold text-[#bca374]">{getStdProj(t.project)}<div className="text-xs text-gray-400 font-normal">{t.area}</div></td><td className="p-4 text-xs text-gray-600">เน€เธฃเธดเนเธก: {fDate(t.startDate)}<br/><span className={od&&t.status!=='เธเธเธเธฒเธ'?'text-red-500 font-bold':''}>เธเธ: {fDate(t.endDate)}</span></td><td className="p-4"><span className={`px-2 py-1 rounded text-[10px] font-bold ${t.status==='เธเธเธเธฒเธ'?'bg-emerald-50 text-emerald-700 border-emerald-200':t.status==='เธเธเธเธฒเธ(เธฃเธญเนเธเธเธฒเธ)'?'bg-yellow-50 text-yellow-700 border-yellow-200':'bg-blue-50 text-blue-700 border-blue-200'}`}>{t.status}</span></td><td className="p-4 text-center"><div className="flex justify-center gap-1"><select value={t.status} onChange={e=>initSt(t.id, e.target.value)} className="border rounded text-xs p-1 outline-none"><option value="เธญเธขเธนเนเธฃเธฐเธซเธงเนเธฒเธเธ”เธณเน€เธเธดเธเธเธฒเธฃ">เธ”เธณเน€เธเธดเธเธเธฒเธฃ</option><option value="เธเธเธเธฒเธ">เธเธเธเธฒเธ</option></select><button type="button" onClick={()=>{const pwd = prompt('เธเธฃเธธเธ“เธฒเนเธชเนเธฃเธซเธฑเธชเธเนเธฒเธเน€เธเธทเนเธญเนเธเนเนเธเธเนเธญเธกเธนเธฅ:');if(pwd !== '131236') return alert('เธฃเธซเธฑเธชเธเนเธฒเธเนเธกเนเธ–เธนเธเธ•เนเธญเธ!');openTaskModal(t);}} className="text-gray-400 hover:text-[#0f2e4a] p-1 bg-gray-100 rounded hover:bg-gray-200"><Icon name="edit2" size={14}/></button></div></td></tr>); })} {vT.length===0 && <tr><td colSpan="5" className="text-center py-10 text-gray-400">เนเธกเนเธกเธตเธเธฒเธ</td></tr>}</tbody></table></div>
      </div>
    );
  };

  const rMont = () => {
    const tS = getTStr(); 
    if(!gFilt.month) return null;
    const sM = new Date(gFilt.month + '-01'); const y = sM.getFullYear(); const m = sM.getMonth(); const dM = new Date(y, m+1, 0).getDate(); const fD = new Date(y, m, 1).getDay(); const ds = Array(fD).fill(null).concat(Array.from({length: dM}, (_, i) => new Date(y, m, i+1)));
    return (
      <div className="bg-white rounded-xl shadow-sm border p-4 animate-in">
         <h2 className="text-xl font-bold text-[#0f2e4a] mb-4 flex items-center"><Icon name="calendar" size={20} className="mr-2 text-[#bca374]"/> เธเธเธดเธ—เธดเธเน€เธ”เธทเธญเธ {gFilt.month}</h2>
        <div className="grid grid-cols-7 gap-px bg-gray-200 border rounded-lg overflow-hidden">{['เธญเธฒ','เธ','เธญ','เธ','เธเธค','เธจ','เธช'].map(d=><div key={d} className="bg-gray-50 py-2 text-center text-xs font-bold text-gray-500">{d}</div>)}{ds.map((d,i) => { if(!d) return <div key={`e-${i}`} className="bg-white/50 min-h-[80px]"></div>; const dS = pYMD(d); const iT = dS === tS; const dTs = tasks.filter(t => t.status!=='เธขเธเน€เธฅเธดเธ' && (gFilt.area==='เธ—เธฑเนเธเธซเธกเธ”'||t.area===gFilt.area) && (gFilt.project==='เธ—เธฑเนเธเธซเธกเธ”'||t.project===gFilt.project) && dS>=(t.startDate||'') && dS<=(t.status==='เธเธเธเธฒเธ'?(t.completedDate||t.endDate):((t.endDate||'') > tS ? t.endDate : tS))); return (<div key={dS} onClick={()=>dTs.length>0 && setCPop({isOpen:true, date:dS, tasks:dTs})} className={`bg-white min-h-[80px] p-1 border-t cursor-pointer hover:bg-slate-50 ${iT?'bg-blue-50/30 ring-1 ring-inset ring-blue-300':''}`}><div className={`text-right text-[10px] mb-1 ${iT?'font-black text-blue-600':'text-gray-400'}`}>{d.getDate()}</div><div className="space-y-0.5">{dTs.slice(0,3).map(t=><div key={t.id} className={`text-[8px] px-1 rounded truncate font-bold ${t.status==='เธเธเธเธฒเธ'?'bg-green-100 text-green-700':'bg-blue-100 text-blue-800'}`}>{getStdProj(t.project)}</div>)}{dTs.length>3 && <div className="text-[8px] text-center text-gray-400 font-bold">+ {dTs.length-3}</div>}</div></div>); })}</div>
      </div>
    );
  };

  const rInf = () => {
    const ft = informs.filter(j => j.status!=='เธขเธเน€เธฅเธดเธ' && j.date?.startsWith(gFilt.month) && (gFilt.area==='เธ—เธฑเนเธเธซเธกเธ”'||j.area===gFilt.area) && (gFilt.project==='เธ—เธฑเนเธเธซเธกเธ”'||getStdProj(j.project)===gFilt.project) && (gFilt.status==='เธ—เธฑเนเธเธซเธกเธ”'||j.status===gFilt.status));
    return (
      <div className="space-y-4 animate-in">
        <div className="bg-white p-4 rounded-xl shadow-sm border flex gap-2"><button type="button" onClick={()=>setITab('form')} className={`flex-1 py-2 text-xs font-bold rounded ${iTab==='form'?'bg-[#0f2e4a] text-white shadow':'bg-gray-100 text-gray-500'}`}>เนเธเนเธเน€เธเธดเธ”เธเธฒเธเนเธซเธกเน</button><button type="button" onClick={()=>setITab('manage')} className={`flex-1 py-2 text-xs font-bold rounded ${iTab==='manage'?'bg-[#0f2e4a] text-white shadow':'bg-gray-100 text-gray-500'}`}>เธเธฑเธ”เธเธฒเธฃเธชเธ–เธฒเธเธฐ</button></div>
        {iTab === 'form' ? (
          <form onSubmit={subInf} className="bg-white p-6 rounded-xl shadow-sm border grid grid-cols-1 md:grid-cols-2 gap-4 border-t-4 border-t-[#bca374]">
            <div><label className="text-xs font-bold mb-1 block">เธงเธฑเธเธ—เธตเน</label><input type="date" value={informForm.date} onChange={e=>setInformForm({...informForm, date: e.target.value})} required className="border rounded-xl px-3 py-2 w-full text-sm outline-none" /></div>
            <div>
              <label className="text-xs font-bold mb-1 block">เธเธนเนเนเธเนเธ / เน€เธเธญเธฃเน</label>
              <div className="flex gap-2">
                <input value={informForm.requesterName} onChange={e=>setInformForm({...informForm, requesterName: e.target.value})} required placeholder="เธเธทเนเธญ" className="border rounded-xl px-3 py-2 w-1/2 text-sm outline-none" />
                <input value={informForm.phone} onChange={e=>setInformForm({...informForm, phone: e.target.value})} required placeholder="เน€เธเธญเธฃเนเนเธ—เธฃ" className="border rounded-xl px-3 py-2 w-1/2 text-sm outline-none" />
              </div>
            </div>
            <div><label className="text-xs font-bold mb-1 block">เนเธเธฃเธเธเธฒเธฃ (เธญเธญเนเธ•เนเธเธทเนเธเธ—เธตเน)</label>
              <select value={informForm.project} required onChange={(e) => { const pData = (sets.projects||[]).find(p=>getProjName(p) === e.target.value); setInformForm({...informForm, project: e.target.value, area: getProjArea(pData)}); }} className="border rounded-xl px-3 py-2 w-full text-sm outline-none"><option value="">เน€เธฅเธทเธญเธ...</option>{(sets.projects||[]).map(p=><option key={p} value={getProjName(p)}>{getProjName(p)}</option>)}</select>
            </div>
            <div><label className="text-xs font-bold mb-1 block">เธเธทเนเธเธ—เธตเน</label><input type="text" value={informForm.area} readOnly className="border rounded-xl px-3 py-2 w-full text-sm outline-none bg-gray-100 text-gray-500" /></div>
            <div><label className="text-xs font-bold mb-1 block">เธเธฃเธฐเน€เธ เธ—เธเธฒเธ</label><select value={informForm.jobType} onChange={e=>setInformForm({...informForm, jobType: e.target.value})} required className="border rounded-xl px-3 py-2 w-full text-sm outline-none"><option value="">เน€เธฅเธทเธญเธ...</option>{(sets.jobTypes||[]).map(a=><option key={a}>{a}</option>)}</select></div>
            <div><label className="text-xs font-bold mb-1 block">เธเธฃเธดเน€เธงเธ“</label><select value={informForm.location} onChange={e=>setInformForm({...informForm, location: e.target.value})} required className="border rounded-xl px-3 py-2 w-full text-sm outline-none"><option value="">เน€เธฅเธทเธญเธ...</option>{(sets.locations||[]).map(a=><option key={a}>{a}</option>)}</select></div>
            <div className="md:col-span-2"><label className="text-xs font-bold mb-1 block">เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธเธฑเธเธซเธฒ</label><textarea value={informForm.details} onChange={e=>setInformForm({...informForm, details: e.target.value})} required rows="3" className="border rounded-xl px-3 py-2 w-full text-sm outline-none resize-none"></textarea></div>
            <div className="md:col-span-2 text-center mt-2"><button type="submit" className="bg-[#bca374] hover:bg-[#a38a5b] text-white px-10 py-2 rounded-lg text-sm font-bold shadow-md">เธชเนเธเนเธเนเธเธเธฒเธ</button></div>
          </form>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-100 border-b"><tr><th className="p-3 w-28">เธงเธฑเธเธ—เธตเน/ID</th><th className="p-3">เธเนเธญเธกเธนเธฅเน€เธเธทเนเธญเธเธ•เนเธ</th><th className="p-3 w-32">เธชเธ–เธฒเธเธฐ</th><th className="p-3 w-28">เธเธฑเธ”เธเธฒเธฃ</th></tr></thead>
                <tbody>
                  {ft.map(j => (
                    <tr key={j.id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-bold">{fDate(j.date)}<div className="text-[9px] text-gray-400 mt-1">{j.id}</div></td>
                      <td className="p-3">
                        <div className="font-bold text-[#0f2e4a] text-sm">{getStdProj(j.project)} <span className="font-normal text-xs text-gray-500">({j.area})</span></div>
                        <div className="text-gray-500 mt-1">{j.requesterName} {j.phone && `| เน€เธเธญเธฃเน: ${j.phone}`}</div>
                        <div className="flex gap-1 mt-1.5 mb-1">
                           {j.jobType && <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[10px] font-medium border">{j.jobType}</span>}
                           {j.location && <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[10px] font-medium border">{j.location}</span>}
                        </div>
                        <div className="italic text-gray-600 mt-1 text-[11px] bg-gray-50 p-1.5 rounded border border-gray-200">
                           {String(j.details || '-').length > 90 ? String(j.details || '-').substring(0, 90) + '...' : String(j.details || '-')}
                        </div>
                        <button type="button" onClick={()=>setInfView(j)} className="mt-2 text-blue-600 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded flex items-center text-[10px] font-bold shadow-sm"><Icon name="search" size={12} className="mr-1"/> เธญเนเธฒเธเธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เน€เธ•เนเธก</button>
                      </td>
                      <td className="p-3"><span className={`px-2 py-1 rounded text-[10px] font-bold ${j.status==='เน€เธเธดเธ” Inform Job เนเธฅเนเธง'?'bg-green-100 text-green-700':'bg-amber-100 text-amber-700'}`}>{j.status}</span>{j.informNo&&<div className="text-[9px] text-green-600 mt-1 font-bold">No: {j.informNo}</div>}</td>
                      <td className="p-3"><select value={j.status} onChange={e=>{if(e.target.value==='เน€เธเธดเธ” Inform Job เนเธฅเนเธง')setIMod({isOpen:true,type:'open',id:j.id,val:''});else if(e.target.value==='เธขเธเน€เธฅเธดเธ')setIMod({isOpen:true,type:'cancel',id:j.id,val:''});else{saveD('informJob',{...j,status:e.target.value})}}} className="border rounded p-1 outline-none text-xs"><option value="เธฃเธญเธ”เธณเน€เธเธดเธเธเธฒเธฃ">เธฃเธญเธ”เธณเน€เธเธดเธเธเธฒเธฃ</option><option value="เน€เธเธดเธ” Inform Job เนเธฅเนเธง">เน€เธเธดเธ”เธเธฒเธ</option><option value="เธขเธเน€เธฅเธดเธ">เธขเธเน€เธฅเธดเธ</option></select></td>
                    </tr>
                  ))} 
                  {ft.length===0 && <tr><td colSpan="4" className="text-center py-10 text-gray-400">เนเธกเนเธกเธตเธเนเธญเธกเธนเธฅเนเธเนเธเน€เธเธดเธ”เธเธฒเธ</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  const rKanb = () => {
    const cT = tasks.filter(t => t.status === 'เธเธเธเธฒเธ' && (gFilt.area==='เธ—เธฑเนเธเธซเธกเธ”'||t.area===gFilt.area) && (gFilt.project==='เธ—เธฑเนเธเธซเธกเธ”'||t.project===gFilt.project));
    const ubGrp = groupTasks(cT.filter(t => t.billingStatus !== 'เธชเนเธเน€เธเธดเธเนเธฅเนเธง')); 
    const biGrp = groupTasks(cT.filter(t => t.billingStatus === 'เธชเนเธเน€เธเธดเธเนเธฅเนเธง' && (t.billingMonth === gFilt.month || (gFilt.month === '2026-06' && (!t.billingMonth || t.billingMonth < '2026-07')))));
    
    return (
      <div className="space-y-4 animate-in">
         <div className="flex justify-between items-center"><h2 className="text-xl font-bold text-[#0f2e4a]">เธเธฃเธฐเธ”เธฒเธเธชเนเธเน€เธเธดเธ (เน€เธ”เธทเธญเธ {gFilt.month})</h2></div>
         <div className="flex flex-col md:flex-row gap-4 h-[70vh]">
            <div className="flex-1 bg-gray-100 rounded-xl p-3 flex flex-col border" onDragOver={e=>e.preventDefault()} onDrop={e=>oDp(e, 'เธฃเธญเธชเนเธเน€เธเธดเธ')}>
              <h3 className="font-bold text-gray-700 mb-3 border-b-2 border-gray-300 pb-2 flex justify-between"><span>เธฃเธญเธชเนเธเน€เธเธดเธ / เธเนเธฒเธเน€เธเธดเธ</span><span className="bg-gray-200 px-2 rounded-full text-xs">{ubGrp.length} เธเธฅเธธเนเธก</span></h3>
              <div className="flex-1 overflow-y-auto space-y-3 hide-scrollbar">
                {ubGrp.map(g => (
                  <div key={g.id} draggable onDragStart={e=>oDS(e, g.id)} className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 cursor-move hover:border-blue-400 relative">
                    <div className="flex justify-between items-start mb-2"><span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded text-[10px]">{g.isWO && g.woNo ? `เนเธเธเธฒเธ: ${g.woNo}` : `JOB: ${g.tasks[0].id}`}</span><button type="button" onClick={()=>moveGroup(g.id, 'เธชเนเธเน€เธเธดเธเนเธฅเนเธง')} className="md:hidden bg-green-100 text-green-700 px-3 py-1 rounded text-[10px] font-bold shadow-sm active:bg-green-200">เธชเนเธเน€เธเธดเธ โก๏ธ</button></div>
                    <div className="font-bold text-[#0f2e4a] text-sm mb-1">{getStdProj(g.project)} <span className="text-xs text-gray-500 font-normal">({g.tasks.length} เธเธฒเธ)</span></div>
                    <div className="space-y-1.5 mt-2">{g.tasks.map((t, i) => (<div key={t.id} className="text-[11px] text-gray-600 bg-gray-50 p-1.5 rounded border border-gray-100"><span className="text-gray-400 font-bold mr-1">#{i+1}</span>{t.details}</div>))}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 bg-green-50 rounded-xl p-3 flex flex-col border border-green-100" onDragOver={e=>e.preventDefault()} onDrop={e=>oDp(e, 'เธชเนเธเน€เธเธดเธเนเธฅเนเธง')}>
              <h3 className="font-bold text-green-700 mb-3 border-b-2 border-green-200 pb-2 flex justify-between"><span>เธชเนเธเน€เธเธดเธเนเธฅเนเธง</span><span className="bg-green-200 px-2 rounded-full text-xs">{biGrp.length} เธเธฅเธธเนเธก</span></h3>
              <div className="flex-1 overflow-y-auto space-y-3 hide-scrollbar">
                {biGrp.map(g => (
                  <div key={g.id} draggable onDragStart={e=>oDS(e, g.id)} className="bg-white p-3 rounded-lg shadow-sm border border-green-200 cursor-move hover:border-green-400 relative">
                    <div className="flex justify-between items-start mb-2"><span className="bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded text-[10px]">{g.isWO && g.woNo ? `เนเธเธเธฒเธ: ${g.woNo}` : `JOB: ${g.tasks[0].id}`}</span><button type="button" onClick={()=>moveGroup(g.id, 'เธฃเธญเธชเนเธเน€เธเธดเธ')} className="md:hidden bg-gray-100 text-gray-600 px-3 py-1 rounded text-[10px] font-bold shadow-sm active:bg-gray-200">โฌ…๏ธ เธขเธเน€เธฅเธดเธ</button></div>
                    <div className="font-bold text-green-800 text-sm mb-1">{getStdProj(g.project)} <span className="text-xs text-green-600/70 font-normal">({g.tasks.length} เธเธฒเธ)</span></div>
                    <div className="space-y-1.5 mt-2 opacity-70">{g.tasks.map((t, i) => (<div key={t.id} className="text-[11px] text-gray-600 bg-gray-50 p-1.5 rounded border border-gray-100 line-clamp-1"><span className="text-gray-400 font-bold mr-1">#{i+1}</span>{t.details}</div>))}</div>
                  </div>
                ))}
              </div>
            </div>
         </div>
      </div>
    )
  };

  const rSet = () => {
    if (!setUnlk) return (<div className="bg-white p-8 rounded-xl shadow border text-center max-w-sm mx-auto mt-10"><h2 className="text-lg font-bold mb-4">เน€เธเนเธฒเธชเธนเนเธฃเธฐเธเธเนเธญเธ”เธกเธดเธ</h2><input type="password" placeholder="เธฃเธซเธฑเธชเธเนเธฒเธ" className="border p-3 rounded-lg w-full mb-4 text-center tracking-widest text-lg outline-none" value={pwd} onChange={e=>setPwd(e.target.value)} onKeyDown={e=>e.key==='Enter'&&pwd==='1312'&&setSetUnlk(true)} /><button type="button" onClick={()=>pwd==='1312'&&setSetUnlk(true)} className="bg-[#0f2e4a] text-white px-4 py-2 rounded-lg w-full font-bold">เธขเธทเธเธขเธฑเธ</button></div>);
    const totalRows = tasks.length + informs.length; 
    const healthPct = Math.min((totalRows / 3000) * 100, 100);
    const healthColor = totalRows < 1500 ? 'bg-green-500' : (totalRows < 2500 ? 'bg-amber-500' : 'bg-red-500');
    
    // เธเธฑเธ”เธเธฅเธธเนเธกเนเธเธฃเธเธเธฒเธฃเธ•เธฒเธกเธเธทเนเธเธ—เธตเนเน€เธเธทเนเธญเนเธชเธ”เธเธเธฅเธชเธงเธขเธเธฒเธก
    const groupedProjects = (sets.projects||[]).reduce((acc, curr) => {
        const p = getProjName(curr), a = getProjArea(curr);
        if (!acc[a]) acc[a] = [];
        acc[a].push({ fullStr: curr, name: p });
        return acc;
    }, {});

    // เธเธฑเธ”เธเธฅเธธเนเธก SLA เธ•เธฒเธกเธเธณเธเธงเธเธงเธฑเธ
    const groupedSlas = (sets.slas||[]).reduce((acc, curr) => {
        const cat = getProjName(curr), days = getProjArea(curr);
        if (!acc[days]) acc[days] = [];
        acc[days].push({ fullStr: curr, name: cat });
        return acc;
    }, {});

    return (
      <div className="space-y-6 animate-in pb-10">
        <div className="bg-white p-6 rounded-xl border shadow-sm border-t-4 border-[#bca374]">
          <h3 className="font-bold text-lg mb-4 flex items-center"><Icon name="fileText" size={20} className="mr-2 text-[#0f2e4a]"/> เธชเนเธเธญเธญเธเธฃเธฒเธขเธเธฒเธเธชเธฃเธธเธ (PDF)</h3>
          <div className="flex flex-wrap gap-4 items-end bg-gray-50 p-4 rounded-lg border">
            <div><label className="text-xs font-bold block mb-1">เธฃเธนเธเนเธเธ</label><select className="border rounded px-3 py-2 text-sm" value={rCfg.type} onChange={e=>setRConfig({...rCfg, type:e.target.value})}><option value="month">เธฃเธฒเธขเน€เธ”เธทเธญเธ</option><option value="year">เธฃเธฒเธขเธเธต</option></select></div>
            <div><label className="text-xs font-bold block mb-1">{rCfg.type==='month'?'เน€เธ”เธทเธญเธ':'เธเธต'}</label>{rCfg.type==='month'?<input type="month" className="border rounded px-3 py-2 text-sm" value={rCfg.val} onChange={e=>setRConfig({...rCfg, val:e.target.value})} />:<input type="number" className="border rounded px-3 py-2 text-sm w-24" value={rCfg.val.substring(0,4)} onChange={e=>setRConfig({...rCfg, val:`${e.target.value}-01`})} />}</div>
            <div><label className="text-xs font-bold block mb-1">เธเธทเนเธเธ—เธตเน</label><select className="border rounded px-3 py-2 text-sm" value={rCfg.area} onChange={e=>setRConfig({...rCfg, area:e.target.value})}><option value="เธ—เธฑเนเธเธซเธกเธ”">เธ—เธฑเนเธเธซเธกเธ”</option>{(sets.areas||[]).map(a=><option key={a}>{a}</option>)}</select></div>
            <div><label className="text-xs font-bold block mb-1">เนเธเธฃเธเธเธฒเธฃ</label><select className="border rounded px-3 py-2 text-sm" value={rCfg.project} onChange={e=>setRConfig({...rCfg, project:e.target.value})}><option value="เธ—เธฑเนเธเธซเธกเธ”">เธ—เธฑเนเธเธซเธกเธ”</option>{(sets.projects||[]).map(p=><option key={p}>{getProjName(p)}</option>)}</select></div>
            <button type="button" onClick={()=>window.print()} className="bg-[#0f2e4a] text-white px-6 py-2 rounded-lg text-sm font-bold shadow flex items-center ml-auto hover:bg-[#1a3f63]"><Icon name="download" size={16} className="mr-2"/> เธเธดเธกเธเน PDF</button>
          </div>
        </div>

        {/* ๐ ๏ธ เธ”เธตเนเธเธเนเธเธฅเนเธญเธเธ•เธฑเนเธเธเนเธฒเนเธซเธกเน เนเธซเนเธเธงเนเธฒเธเธเธถเนเธเนเธฅเธฐเธญเนเธฒเธเธเนเธฒเธข */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* ๐ ๏ธ เธซเธกเธงเธ” เนเธเธฃเธเธเธฒเธฃ -> เธเธทเนเธเธ—เธตเน (เธเธฑเธ”เธฃเธนเธเนเธเธเนเธซเธกเน Group by Area) */}
          <div className="bg-white p-5 rounded-xl border shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-sm text-[#0f2e4a]">เธเธฑเธ”เธเธฅเธธเนเธกเนเธเธฃเธเธเธฒเธฃเธ•เธฒเธกเธเธทเนเธเธ—เธตเน</h3>
              <button type="button" onClick={()=>clearSList('projects')} className="text-xs text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded flex items-center"><Icon name="trash" size={14} className="mr-1"/>เธฅเธเธ—เธฑเนเธเธซเธกเธ”</button>
            </div>
            <div className="flex-1 overflow-y-auto max-h-[400px] pr-2 hide-scrollbar space-y-3 border border-gray-100 p-3 rounded">
              {Object.keys(groupedProjects).map(area => (
                <div key={area} className="border rounded-lg overflow-hidden shadow-sm">
                  <div className="bg-gray-100 px-3 py-2 text-xs font-bold text-[#0f2e4a] border-b">{area || 'เนเธกเนเนเธ”เนเธฃเธฐเธเธธเธเธทเนเธเธ—เธตเน'}</div>
                  <div className="p-3 flex flex-wrap gap-2 bg-white">
                    {groupedProjects[area].map(p => (
                      <span key={p.fullStr} className="bg-gray-50 border border-gray-200 text-gray-700 px-2 py-1.5 rounded text-xs flex items-center shadow-sm">
                        {p.name}
                        <button type="button" onClick={()=>dlS('projects', p.fullStr)} className="ml-1.5 text-red-400 hover:text-red-600"><Icon name="x" size={10}/></button>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2 pt-4 border-t">
              <input type="text" placeholder="เธเธทเนเธญเนเธเธฃเธเธเธฒเธฃ..." className="border rounded px-3 py-2 text-sm flex-1 min-w-0 bg-gray-50 focus:bg-white transition-colors" value={sInp.projects} onChange={e=>setSInp({...sInp,projects:e.target.value})} />
              <select className="border rounded px-3 py-2 text-sm w-28 bg-gray-50 focus:bg-white transition-colors" value={sInp.projArea} onChange={e=>setSInp({...sInp,projArea:e.target.value})}>
                <option value="">เน€เธฅเธทเธญเธเธเธทเนเธเธ—เธตเน</option>
                {(sets.areas||[]).map(a=><option key={a}>{a}</option>)}
              </select>
              <button type="button" onClick={()=>sInp.projects&&sInp.projArea&&upS('projects',`${sInp.projects}|${sInp.projArea}`)} className="bg-[#0f2e4a] text-white px-4 rounded shadow hover:bg-[#1a3f63] transition-colors"><Icon name="plus" size={16}/></button>
            </div>
          </div>
          
          {/* ๐ ๏ธ เธซเธกเธงเธ”เธเธฒเธ -> เธเธฃเธญเธเน€เธงเธฅเธฒ (SLA) เธขเนเธฒเธขเธกเธฒเธญเธขเธนเนเนเธ–เธงเธเธเนเธ—เธ Email */}
          <div className="bg-white p-5 rounded-xl border shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-sm text-[#0f2e4a]">เธซเธกเธงเธ”เธเธฒเธ โก๏ธ เธเธฃเธญเธเน€เธงเธฅเธฒ (SLA)</h3><button type="button" onClick={()=>clearSList('slas')} className="text-xs text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded flex items-center"><Icon name="trash" size={14} className="mr-1"/>เธฅเธเธ—เธฑเนเธเธซเธกเธ”</button></div>
            <div className="flex-1 overflow-y-auto max-h-[400px] pr-2 hide-scrollbar space-y-3 border border-gray-100 p-3 rounded">
              {Object.keys(groupedSlas).sort((a,b)=>Number(a)-Number(b)).map(days => (
                <div key={days} className="border rounded-lg overflow-hidden shadow-sm">
                  <div className="bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900 border-b flex justify-between items-center">
                    <span>โณ {days} เธงเธฑเธ</span>
                    <span className="bg-white text-amber-700 px-2 py-0.5 rounded text-[10px] shadow-sm">{groupedSlas[days].length} เธฃเธฒเธขเธเธฒเธฃ</span>
                  </div>
                  <div className="p-3 flex flex-wrap gap-2 bg-white">
                    {groupedSlas[days].map(item => (
                      <span key={item.fullStr} className="bg-amber-50 border border-amber-200 text-amber-800 px-2.5 py-1.5 rounded text-xs flex items-center shadow-sm font-medium">
                        {item.name}
                        <button type="button" onClick={()=>dlS('slas', item.fullStr)} className="ml-1.5 text-red-400 hover:text-red-600"><Icon name="x" size={12}/></button>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2 pt-4 border-t">
              <input type="text" placeholder="เธซเธกเธงเธ”เธเธฒเธ SLA..." className="border rounded px-3 py-2 text-sm flex-1 min-w-0 bg-gray-50" value={sInp.slas} onChange={e=>setSInp({...sInp,slas:e.target.value})} />
              <input type="number" placeholder="เธงเธฑเธ" className="border rounded px-3 py-2 text-sm w-20 bg-gray-50" value={sInp.slaDays} onChange={e=>setSInp({...sInp,slaDays:e.target.value})} />
              <button type="button" onClick={()=>sInp.slas&&sInp.slaDays&&upS('slas',`${sInp.slas}|${sInp.slaDays}`)} className="bg-[#bca374] text-white px-4 rounded shadow hover:bg-[#a38a5b]"><Icon name="plus" size={16}/></button>
            </div>
          </div>
        </div>

        {/* ๐ ๏ธ เธซเธกเธงเธ” เธญเธตเน€เธกเธฅเนเธเนเธเน€เธ•เธทเธญเธ (เนเธขเธเน€เธเนเธเธเธฅเนเธญเธเนเธซเธเนเน€เธ•เนเธกเธเธงเธฒเธกเธเธงเนเธฒเธเน€เธเธทเนเธญเนเธซเนเธญเนเธฒเธเธเนเธฒเธข) */}
        <div className="bg-white p-6 rounded-xl border shadow-sm flex flex-col lg:flex-row gap-8">
          <div className="flex-1 flex flex-col border-b lg:border-b-0 lg:border-r pb-6 lg:pb-0 lg:pr-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-sm text-[#0f2e4a] flex items-center"><Icon name="mail" size={18} className="mr-2 text-blue-500"/> เธฃเธฒเธขเธเธทเนเธญเนเธฅเธฐเธชเธดเธ—เธเธดเนเธเธฒเธฃเธฃเธฑเธเธญเธตเน€เธกเธฅ</h3>
              <button type="button" onClick={()=>clearSList('emails')} className="text-xs text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded flex items-center"><Icon name="trash" size={14} className="mr-1"/>เธฅเธเธ—เธฑเนเธเธซเธกเธ”</button>
            </div>
            <div className="flex-1 overflow-y-auto max-h-[450px] pr-2 hide-scrollbar space-y-3">
              {(sets.emails||[]).map(item => {
                const parts = item.split('|'), em = parts[0], projs = parts[1] ? parts[1].split(',') : ['เธ—เธฑเนเธเธซเธกเธ”'];
                return (
                  <div key={item} className="border rounded-lg overflow-hidden shadow-sm">
                    <div className="bg-blue-50/50 px-4 py-2.5 flex justify-between items-center border-b border-blue-100">
                      <span className="font-bold text-[#0f2e4a] text-sm">{em}</span>
                      <button type="button" onClick={()=>dlS('emails', item)} className="text-red-400 hover:text-red-600 p-1 hover:bg-red-50 rounded"><Icon name="trash" size={14}/></button>
                    </div>
                    <div className="p-3 flex flex-wrap gap-2 bg-white">
                      {projs.map(p => (
                        <span key={p} className={`px-2.5 py-1.5 rounded text-xs flex items-center font-medium border ${p==='เธ—เธฑเนเธเธซเธกเธ”'?'bg-amber-50 text-amber-700 border-amber-200':'bg-blue-50 text-blue-700 border-blue-200 shadow-sm'}`}>
                          {p}
                          {p!=='เธ—เธฑเนเธเธซเธกเธ”' && <button type="button" onClick={()=>rmEmailProj(item, p)} className="ml-1.5 text-blue-400 hover:text-blue-600"><Icon name="x" size={12}/></button>}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          
          <div className="flex-1 flex flex-col">
            <h3 className="font-bold text-sm text-[#0f2e4a] mb-4">เน€เธเธดเนเธก / เนเธเนเนเธ เธชเธดเธ—เธเธดเนเธญเธตเน€เธกเธฅ</h3>
            <div className="bg-gray-50 p-4 rounded-xl border flex-1 flex flex-col">
              <label className="text-xs font-bold text-gray-700 mb-1">เธญเธตเน€เธกเธฅเธเธนเนเธฃเธฑเธ</label>
              <input type="email" placeholder="เธ•เธฑเธงเธญเธขเนเธฒเธ: admin@lh.co.th" className="border rounded-lg px-4 py-2.5 text-sm w-full bg-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors mb-4 shadow-sm" value={emForm.email} onChange={e=>setEmForm({...emForm, email:e.target.value})} />
              
              <label className="text-xs font-bold text-gray-700 mb-1">เน€เธฅเธทเธญเธเนเธเธฃเธเธเธฒเธฃเธ—เธตเนเธ•เนเธญเธเธเธฒเธฃเนเธซเนเนเธเนเธเน€เธ•เธทเธญเธ</label>
              <div className="border rounded-lg bg-white p-3 max-h-[300px] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 hide-scrollbar shadow-inner mb-4 flex-1">
                 <label className="flex items-center text-xs cursor-pointer hover:bg-gray-50 p-2.5 rounded-lg transition border border-amber-200 bg-amber-50 col-span-1 sm:col-span-2 shadow-sm">
                    <input type="checkbox" className="mr-3 accent-[#bca374] w-4 h-4" checked={emForm.selectedProjs.includes('เธ—เธฑเนเธเธซเธกเธ”')} onChange={() => toggleEmailProj('เธ—เธฑเนเธเธซเธกเธ”')} /> <span className="font-bold text-amber-800">เน€เธฅเธทเธญเธเธ—เธธเธเนเธเธฃเธเธเธฒเธฃ (เธฃเธฑเธเนเธเนเธเน€เธ•เธทเธญเธเธ—เธฑเนเธเธซเธกเธ”)</span>
                 </label>
                 {(sets.projects||[]).map(p => {
                    const pName = getProjName(p);
                    return (<label key={pName} className="flex items-center text-xs text-gray-700 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition border border-gray-100 shadow-sm"><input type="checkbox" className="mr-2 accent-[#0f2e4a] w-3.5 h-3.5" checked={emForm.selectedProjs.includes(pName)} onChange={() => toggleEmailProj(pName)} /> <span className="truncate" title={pName}>{pName}</span></label>);
                 })}
              </div>
              <button type="button" onClick={addEmailMappingV2} className="bg-[#0f2e4a] text-white px-4 py-3 rounded-lg shadow-md hover:bg-[#1a3f63] text-sm font-bold w-full transition-colors mt-auto flex justify-center items-center"><Icon name="save" size={16} className="mr-2" /> เธเธฑเธเธ—เธถเธเธชเธดเธ—เธเธดเนเธฃเธฑเธเธญเธตเน€เธกเธฅ</button>
            </div>
          </div>
        </div>


        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[{k:'areas',l:'เธเธทเนเธเธ—เธตเน'},{k:'jobTypes',l:'เธเธฃเธฐเน€เธ เธ—เธเธฒเธ'},{k:'locations',l:'เธเธฃเธดเน€เธงเธ“'}].map(x => (
            <div key={x.k} className="bg-white p-5 rounded-xl border shadow-sm flex flex-col">
              <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-sm text-[#0f2e4a]">{x.l}</h3><button type="button" onClick={()=>clearSList(x.k)} className="text-xs text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded flex items-center"><Icon name="trash" size={14} className="mr-1"/>เธฅเธเธ—เธฑเนเธเธซเธกเธ”</button></div>
              <ul className="flex-1 overflow-y-auto max-h-[350px] space-y-2 pr-2 text-xs hide-scrollbar border border-gray-100 p-3 rounded">
                {(sets[x.k]||[]).map(item=><li key={item} className="flex justify-between items-center bg-gray-50 px-3 py-2 border rounded-lg shadow-sm"><span>{item}</span><button type="button" onClick={()=>dlS(x.k,item)} className="text-red-400 hover:text-red-600"><Icon name="trash" size={14}/></button></li>)}
              </ul>
              <div className="mt-4 flex gap-2 pt-4 border-t">
                <input type="text" placeholder="เน€เธเธดเนเธกเธเนเธญเธกเธนเธฅเนเธซเธกเน..." className="border rounded px-3 py-2 text-sm flex-1 min-w-0 bg-gray-50" value={sInp[x.k]||''} onChange={e=>setSInp({...sInp,[x.k]:e.target.value})} onKeyDown={e=>e.key==='Enter'&&upS(x.k,sInp[x.k])}/>
                <button type="button" onClick={()=>upS(x.k,sInp[x.k])} className="bg-[#0f2e4a] text-white px-4 rounded shadow hover:bg-[#1a3f63]"><Icon name="plus" size={16}/></button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-xl border shadow-sm flex flex-col justify-center items-center text-center space-y-3">
            <Icon name="mail" size={32} className="text-blue-500 mb-2"/>
            <div className="font-bold text-sm">เธ—เธ”เธชเธญเธเธฃเธฐเธเธเธญเธตเน€เธกเธฅ</div>
            <div className="text-xs text-gray-500">เธ—เธ”เธชเธญเธเธเธฒเธฃเธชเนเธเธญเธตเน€เธกเธฅเนเธเธขเธฑเธเธเธนเนเธ”เธนเนเธฅเนเธเธฃเธเธเธฒเธฃเธ—เธฑเนเธเธซเธกเธ”เน€เธเธทเนเธญเธเธงเธฒเธกเธกเธฑเนเธเนเธ</div>
            <div className="flex flex-col sm:flex-row gap-2 w-full mt-4">
              <button type="button" onClick={testEmailSystem} className="flex-1 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-2 rounded-lg text-[11px] font-bold shadow hover:bg-blue-100">เธ—เธ”เธชเธญเธเธเธฒเธฃเน€เธเธทเนเธญเธกเธ•เนเธญ (Ping)</button>
              <button type="button" onClick={forceScanRealTasks} className="flex-1 bg-purple-50 text-purple-700 border border-purple-200 px-3 py-2 rounded-lg text-[11px] font-bold shadow hover:bg-purple-100">เธชเนเธเธเธเธฒเธเธฅเนเธฒเธเนเธฒ (เธเธญเธเธเธฃเธดเธ)</button>
              <button type="button" onClick={installTrigger} className="flex-1 bg-amber-50 text-amber-700 border border-amber-200 px-3 py-2 rounded-lg text-[11px] font-bold shadow hover:bg-amber-100">เธ•เธดเธ”เธ•เธฑเนเธเธเธญเธ—เนเธเนเธเน€เธ•เธทเธญเธเธญเธฑเธ•เนเธเธกเธฑเธ•เธด</button>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border shadow-sm space-y-4">
            <div><h3 className="font-bold text-sm mb-2 flex items-center"><Icon name="clock" size={16} className="mr-2 text-amber-500"/> เน€เธงเธฅเธฒเธ•เธฑเธ”เน€เธเธ“เธ‘เน Overdue</h3><input type="time" className="border rounded-lg px-4 py-2 text-sm outline-none bg-gray-50 w-full" value={sets.overdueTime} onChange={e=>upS('overdueTime',e.target.value,false)} /></div>
            <div><h3 className="font-bold text-sm mb-2 flex items-center"><Icon name="fileText" size={16} className="mr-2 text-red-500"/> เธเธตเธ”เธเธณเธเธฑเธ”เธญเธญเธเนเธเธเธฒเธเธเนเธฒ (เธเธก.)</h3><input type="number" className="border rounded-lg px-4 py-2 text-sm w-full outline-none bg-gray-50" value={sets.lateWorkOrderHours} onChange={e=>upS('lateWorkOrderHours',e.target.value,false)} /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border shadow-sm border-t-4 border-[#0f2e4a]">
          <h3 className="font-bold text-lg mb-4 flex items-center"><Icon name="database" size={20} className="mr-2 text-[#0f2e4a]"/> เธจเธนเธเธขเนเธเธฑเธ”เธเธฒเธฃเธเนเธญเธกเธนเธฅ (Data Center)</h3>
          <div className="mb-5 bg-gray-50 p-4 rounded-lg border flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex-1 w-full">
              <div className="flex justify-between text-xs font-bold mb-2 text-gray-700"><span>เธเธฃเธดเธกเธฒเธ“เธเนเธญเธกเธนเธฅเธฃเธงเธกเธฃเธฐเธเธ</span><span>{totalRows} เธฃเธฒเธขเธเธฒเธฃ</span></div>
              <div className="w-full bg-gray-200 rounded-full h-3"><div className={`${healthColor} h-3 rounded-full transition-all duration-500`} style={{width: `${healthPct}%`}}></div></div>
            </div>
            <button type="button" onClick={runMigration} className="w-full md:w-auto bg-purple-50 text-purple-700 border border-purple-200 px-4 py-2.5 rounded-lg text-xs font-bold flex justify-center items-center hover:bg-purple-100 transition shadow-sm"><Icon name="database" size={16} className="mr-2"/> เธ”เธถเธเธเนเธญเธกเธนเธฅ Sheet เน€เธเนเธฒ Firebase</button>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={()=>downloadCSV(tasks, `Tasks_Backup_${getTStr()}.csv`)} className="flex-1 bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2.5 rounded-lg text-xs font-bold flex justify-center items-center hover:bg-blue-100 transition shadow-sm"><Icon name="download" size={16} className="mr-2"/> เธชเธณเธฃเธญเธเธเนเธญเธกเธนเธฅเธเธฒเธ (CSV)</button>
            <button type="button" onClick={()=>downloadCSV(informs, `InformJobs_Backup_${getTStr()}.csv`)} className="flex-1 bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2.5 rounded-lg text-xs font-bold flex justify-center items-center hover:bg-blue-100 transition shadow-sm"><Icon name="download" size={16} className="mr-2"/> เธชเธณเธฃเธญเธเนเธเนเธเน€เธเธดเธ”เธเธฒเธ (CSV)</button>
            <button type="button" onClick={handleClearData} className="flex-none bg-red-50 text-red-600 border border-red-200 px-6 py-2.5 rounded-lg text-xs font-bold flex justify-center items-center hover:bg-red-100 transition shadow-sm"><Icon name="trash" size={16} className="mr-2"/> เธฅเนเธฒเธเธเนเธญเธกเธนเธฅ Firebase (Reset)</button>
          </div>
        </div>
      </div>
    );
  };

  const PReport = () => {
    const isY = rCfg.type === 'year'; const fS = isY ? rCfg.val.substring(0,4) : rCfg.val; const tS = getTStr();
    const pMap = {};
    (sets.projects||[]).forEach(p => { const name = getProjName(p); pMap[name.replace(/[\s\-]/g, '').toUpperCase()] = name; });
    const getStdName = (raw) => { const clean = String(raw || 'เนเธกเนเธฃเธฐเธเธธ').trim(); const norm = clean.replace(/[\s\-]/g, '').toUpperCase(); if (pMap[norm]) return pMap[norm]; pMap[norm] = clean; return clean; };

    const allPeriodTasks = tasks.filter(t => {
      if(!t.startDate || !String(t.startDate||'').startsWith(fS)) return false;
      if(rCfg.area !== 'เธ—เธฑเนเธเธซเธกเธ”' && String(t.area||'').trim() !== rCfg.area) return false;
      const stdP = getStdName(t.project);
      if(rCfg.project !== 'เธ—เธฑเนเธเธซเธกเธ”' && stdP !== rCfg.project) return false;
      return true;
    });

    const rT = allPeriodTasks.filter(t => t.status !== 'เธขเธเน€เธฅเธดเธ');

    const rOd = rT.filter(t => t.overdueStatus === 'เน€เธเธดเธเธเธณเธซเธเธ”' || t.overdueStatus === 'เธญเธญเธเนเธเธเธฒเธเธเนเธฒ' || chkOvdTimeAware(t, tS));
    const rLateWo = rT.filter(t => t.lateWorkOrder === true);
    const rC = rT.filter(t => t.status === 'เธเธเธเธฒเธ' && !rOd.includes(t)); 
    const rO = rT.filter(t => t.status !== 'เธเธเธเธฒเธ' && !rOd.includes(t));
    
    const pSt = {}; 
    rT.forEach(t => { 
      const pName = getStdName(t.project);
      if(!pSt[pName]) pSt[pName] = { t:0, d:0, o:0, od:0 }; 
      pSt[pName].t++; 
      if(rOd.includes(t)) pSt[pName].od++; 
      else if(t.status==='เธเธเธเธฒเธ') pSt[pName].d++; 
      else pSt[pName].o++; 
    });
    
    const allC = tasks.filter(t => {
      if (t.status !== 'เธเธเธเธฒเธ') return false;
      if (rCfg.area !== 'เธ—เธฑเนเธเธซเธกเธ”' && String(t.area||'').trim() !== rCfg.area) return false;
      if (rCfg.project !== 'เธ—เธฑเนเธเธซเธกเธ”' && getStdName(t.project) !== rCfg.project) return false;
      return true;
    });

    const unbilledTasks = allC.filter(t => t.billingStatus !== 'เธชเนเธเน€เธเธดเธเนเธฅเนเธง'); const ub = unbilledTasks.length; const b = allC.filter(t => t.billingStatus === 'เธชเนเธเน€เธเธดเธเนเธฅเนเธง').length;
    const ubBreakdown = {}; unbilledTasks.forEach(t => { let m = "เนเธกเนเธฃเธฐเธเธธเน€เธ”เธทเธญเธ"; if (t.completedDate) m = String(t.completedDate||'').substring(0,7); else if (t.endDate) m = String(t.endDate||'').substring(0,7); if (!ubBreakdown[m]) ubBreakdown[m] = 0; ubBreakdown[m]++; });
    const sortedUbMonths = Object.keys(ubBreakdown).sort();

    return (
      <div id="print-area" className="hidden p-8 font-sans bg-white">
        <div className="text-center border-b-2 border-[#0f2e4a] pb-4 mb-6"><h1 className="text-2xl font-bold text-[#0f2e4a] uppercase">เธฃเธฒเธขเธเธฒเธเธเธฅเธเธฒเธฃเธ”เธณเน€เธเธดเธเธเธฒเธ LH Task-Flow</h1><p className="text-sm text-gray-600 mt-2 font-bold">เธฃเธญเธ: {isY ? `เธเธต ${fS}` : `เน€เธ”เธทเธญเธ ${fS}`} | เธเธทเนเธเธ—เธตเน: {rCfg.area} | เนเธเธฃเธเธเธฒเธฃ: {rCfg.project}</p></div>
        <div className="flex gap-4 mb-8 print-break"><div className="flex-1 bg-gray-50 border p-4 rounded-lg text-center"><p className="text-xs text-gray-500 font-bold">เธเธฃเธดเธกเธฒเธ“เธเธฒเธเธ—เธตเนเนเธ”เนเธฃเธฑเธ</p><h2 className="text-2xl font-black">{rT.length}</h2></div><div className="flex-1 bg-green-50 border p-4 rounded-lg text-center"><p className="text-xs text-green-700 font-bold">เธเธเธเธฒเธ(เนเธเธเธณเธซเธเธ”)</p><h2 className="text-2xl font-black text-green-700">{rC.length}</h2></div><div className="flex-1 bg-yellow-50 border p-4 rounded-lg text-center"><p className="text-xs text-yellow-700 font-bold">เธ”เธณเน€เธเธดเธเธเธฒเธฃ</p><h2 className="text-2xl font-black text-yellow-700">{rO.length}</h2></div><div className="flex-1 bg-red-50 border p-4 rounded-lg text-center"><p className="text-xs text-red-700 font-bold">เธฅเนเธฒเธเนเธฒ/เน€เธเธดเธเธเธณเธซเธเธ”</p><h2 className="text-2xl font-black text-red-700">{rOd.length}</h2></div></div>
        <div className="mb-8 p-4 border rounded-lg bg-gray-50 print-break"><h3 className="font-bold text-[#0f2e4a] mb-2 text-sm border-b pb-2">เธชเธฃเธธเธเธชเนเธเน€เธเธดเธ (เน€เธเธเธฒเธฐเธเธฒเธเธ—เธตเนเธเธเนเธฅเนเธง)</h3><div className="flex justify-between px-4 text-sm mb-2"><div><span className="font-bold text-green-600">เธชเนเธเน€เธเธดเธเนเธฅเนเธงเธ—เธฑเนเธเธซเธกเธ”เนเธเธฃเธฐเธเธ:</span> {b} เธฃเธฒเธขเธเธฒเธฃ</div><div><span className="font-bold text-red-600">เธเนเธฒเธเน€เธเธดเธ (เธชเธฐเธชเธกเธ—เธฑเนเธเธซเธกเธ”):</span> {ub} เธฃเธฒเธขเธเธฒเธฃ</div></div>{ub > 0 && (<div className="px-4 text-[11px] mt-3 border-t pt-3 text-gray-600 flex flex-wrap gap-2 items-center"><span className="font-bold text-gray-800">เนเธเธเนเธเธเธฃเธฒเธขเธเธฒเธฃเธเนเธฒเธเน€เธเธดเธเธ•เธฒเธกเธฃเธญเธเน€เธ”เธทเธญเธ:</span>{sortedUbMonths.map(m => (<span key={m} className="bg-white border border-gray-300 px-2 py-0.5 rounded shadow-sm text-red-600 font-bold">{m} : {ubBreakdown[m]} เธฃเธฒเธขเธเธฒเธฃ</span>))}</div>)}</div>
        <div className="mb-8 print-break"><h3 className="font-bold text-[#0f2e4a] mb-4 text-sm border-b pb-2">เธชเธ–เธฒเธเธฐเธเธฒเธเนเธขเธเธ•เธฒเธกเนเธเธฃเธเธเธฒเธฃ</h3><div className="space-y-3">{Object.keys(pSt).map(p => { const s = pSt[p]; return (<div key={p} className="flex items-center text-xs"><div className="w-1/4 font-bold truncate pr-2">{p}</div><div className="w-2/4 bg-gray-200 h-5 rounded overflow-hidden flex">{s.t>0&&<div style={{width:`${(s.d/s.t)*100}%`}} className="bg-green-500 h-full"></div>}{s.t>0&&<div style={{width:`${(s.o/s.t)*100}%`}} className="bg-yellow-400 h-full"></div>}{s.t>0&&<div style={{width:`${(s.od/s.t)*100}%`}} className="bg-red-500 h-full"></div>}</div><div className="w-1/4 pl-3 text-[10px] text-gray-500">เธฃเธงเธก {s.t} (เธเธ:{s.d}, เธ—เธณ:{s.o}, เธเนเธฒ:{s.od})</div></div>); })}</div><div className="flex gap-4 text-[10px] justify-center mt-4 font-bold"><div className="flex items-center"><span className="w-3 h-3 bg-green-500 rounded-sm mr-1"></span>เธเธเธเธฒเธ(เนเธเธเธณเธซเธเธ”)</div><div className="flex items-center"><span className="w-3 h-3 bg-yellow-400 rounded-sm mr-1"></span>เธเธณเธฅเธฑเธเธ”เธณเน€เธเธดเธเธเธฒเธฃ</div><div className="flex items-center"><span className="w-3 h-3 bg-red-500 rounded-sm mr-1"></span>เธฅเนเธฒเธเนเธฒ/เน€เธเธดเธเธเธณเธซเธเธ”</div></div></div>
        <div className="print-break"><h3 className="font-bold text-[#0f2e4a] mb-2 text-sm border-b pb-2">เธเธฒเธเธฅเนเธฒเธเนเธฒ/เน€เธเธดเธเธเธณเธซเธเธ” (เธฃเธงเธกเธเธฒเธเธ—เธตเนเธเธเธเนเธฒเธเธงเนเธฒเธเธณเธซเธเธ”)</h3><table className="w-full text-[11px] text-left border-collapse border"><thead><tr className="bg-gray-100"><th className="border p-2">เธฃเธซเธฑเธชเธเธฒเธ</th><th className="border p-2">เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”</th><th className="border p-2">เธชเธ–เธฒเธเธฐ</th><th className="border p-2">เธเธณเธซเธเธ”เน€เธชเธฃเนเธ</th></tr></thead><tbody>{rOd.map(t=>(<tr key={t.id}><td className="border p-2 font-bold text-blue-700">{t.workOrderNo || t.id}<br/><span className="text-gray-600 font-normal">{getStdName(t.project)}</span></td><td className="border p-2">{t.details}{t.overdueReason && <div className="mt-1 p-1 bg-red-50 text-red-600 border border-red-200 rounded"><strong>เธชเธฒเน€เธซเธ•เธธเธ—เธตเนเธเนเธฒ:</strong> {t.overdueReason}</div>}</td><td className="border p-2 text-red-600">{t.status}<br/><span className="text-[9px]">({t.overdueStatus || 'เน€เธเธดเธเธเธณเธซเธเธ”'})</span></td><td className="border p-2 text-red-600 font-bold">{fDate(t.endDate) || '-'}</td></tr>))}</tbody></table></div>
        {rLateWo.length > 0 && (
            <div className="print-break mt-6"><h3 className="font-bold text-[#0f2e4a] mb-2 text-sm border-b pb-2">เธเธฒเธเธ—เธตเนเธญเธญเธเนเธเธเธฒเธเธเนเธฒ (เน€เธฅเธขเธเธณเธซเธเธ” 3 เธงเธฑเธ)</h3><table className="w-full text-[11px] text-left border-collapse border"><thead><tr className="bg-gray-100"><th className="border p-2">เธฃเธซเธฑเธชเธเธฒเธ / เน€เธฅเธเธ—เธตเนเนเธเธเธฒเธ</th><th className="border p-2">เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”</th><th className="border p-2">เธชเธ–เธฒเธเธฐ</th><th className="border p-2">เธงเธฑเธเธ—เธตเนเธเธเธเธฒเธ/เธงเธฑเธเธ—เธตเนเธญเธญเธเนเธเธเธฒเธ</th></tr></thead><tbody>{rLateWo.map(t=>(<tr key={t.id}><td className="border p-2 font-bold text-amber-700">{t.workOrderNo || t.id}<br/><span className="text-gray-600 font-normal">{getStdName(t.project)}</span></td><td className="border p-2">{t.details}</td><td className="border p-2 text-amber-700">{t.status}</td><td className="border p-2 text-amber-700 font-bold">เธเธ: {fDate(t.completedDate) || '-'}<br/><span className="text-red-500 font-normal">เธญเธญเธเนเธเธเธฒเธเธฅเนเธฒเธเนเธฒเธเธงเนเธฒเธเธณเธซเธเธ”</span></td></tr>))}</tbody></table></div>
        )}
      </div>
    );
  };

  return (
    <React.Fragment>
      <GlobalStyles />
      {loading && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-[99999] flex flex-col justify-center items-center text-[#0f2e4a]">
          <Icon name="loader2" size={40} className="animate-spin mb-4 text-[#bca374]" />
          <h2 className="text-lg font-bold">เธเธณเธฅเธฑเธเธเธฃเธฐเธกเธงเธฅเธเธฅ...</h2>
        </div>
      )}
      <div className="w-full min-h-screen">
        <div id="app-main" className="flex h-screen overflow-hidden text-slate-800 print:hidden">
          <aside className="w-64 bg-[#0f2e4a] text-white hidden md:flex flex-col shadow-xl z-20">
            <div className="p-6 border-b border-white/10"><div className="text-xl font-bold text-[#bca374]">LH <span className="font-light text-white">TaskFlow</span></div></div>
            <nav className="p-4 space-y-1 flex-1">
              {[{i:'dashboard',l:'เนเธ”เธเธเธญเธฃเนเธ”', icon:'layoutDashboard'},{i:'daily',l:'เธเธฒเธเธฃเธฒเธขเธงเธฑเธ', icon:'listTodo'},{i:'monthly',l:'เธเธเธดเธ—เธดเธ', icon:'calendar'},{i:'kanban',l:'เธชเนเธเน€เธเธดเธ', icon:'fileText'},{i:'inform',l:'เนเธเนเธเน€เธเธดเธ”เธเธฒเธ', icon:'bell'},{i:'settings',l:'เธ•เธฑเนเธเธเนเธฒ', icon:'settings'}].map(x=>(
                <button type="button" key={x.i} onClick={()=>{setTab(x.i);if(x.i!=='settings')setSetUnlk(false);}} className={`w-full text-left flex items-center px-4 py-3 rounded-lg text-xs font-bold transition-colors ${tab===x.i?'bg-[#bca374]':'hover:bg-white/10'}`}><Icon name={x.icon} size={16} className="mr-2"/>{x.l}</button>
              ))}
            </nav>
          </aside>
          <main className="flex-1 flex flex-col min-w-0 bg-[#f4f6f8] relative">
            <header className="bg-white h-14 flex items-center justify-between px-6 shrink-0 z-20 shadow-sm"><div className="font-bold text-[#0f2e4a] text-sm md:text-base">WORK CENTER</div><button type="button" onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 800); }} className="p-1.5 bg-gray-100 rounded text-gray-500 hover:text-[#0f2e4a]">{loading?<Icon name="loader2" size={16} className="animate-spin"/>:<Icon name="database" size={16}/>}</button></header>
            <GFBar />
            <div className="flex-1 overflow-auto p-4 md:p-6 relative">
              {tab==='dashboard'&&rDash()} 
              {tab==='daily'&&rDail()} 
              {tab==='monthly'&&rMont()} 
              {tab==='kanban'&&rKanb()} 
              {tab==='inform'&&rInf()} 
              {tab==='settings'&&rSet()}
            </div>
          </main>
          <nav className="md:hidden fixed bottom-0 w-full bg-white border-t flex justify-around p-2 z-[999]">
            {[{i:'dashboard',l:'เธ เธฒเธเธฃเธงเธก', icon:'layoutDashboard'},{i:'daily',l:'เธฃเธฒเธขเธงเธฑเธ', icon:'listTodo'},{i:'monthly',l:'เธเธเธดเธ—เธดเธ', icon:'calendar'},{i:'kanban',l:'เธชเนเธเน€เธเธดเธ', icon:'fileText'},{i:'inform',l:'เนเธเนเธเธเธฒเธ', icon:'bell'},{i:'settings',l:'เธ•เธฑเนเธเธเนเธฒ', icon:'settings'}].map(x=>(
              <button type="button" key={x.i} onClick={()=>{setTab(x.i);if(x.i!=='settings')setSetUnlk(false);}} className={`flex flex-col items-center p-2 w-14 ${tab===x.i?'text-[#bca374] -translate-y-1':'text-gray-400'} transition-transform`}><Icon name={x.icon} size={20} className={tab===x.i?'fill-current/20':''} /><div className="text-[9px] font-bold mt-1 truncate w-full text-center">{x.l}</div></button>
            ))}
          </nav>

          {oPop.isOpen && <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[9999]" onClick={()=>setOPop({isOpen:false,tasks:[]})}><div className="bg-white rounded-xl shadow-2xl p-5 w-full max-w-lg max-h-[80vh] flex flex-col" onClick={e=>e.stopPropagation()}><div className="flex justify-between items-center mb-4 border-b pb-2"><h3 className="font-bold text-red-600 flex items-center"><Icon name="alertTriangle" size={18} className="mr-2"/> เธเธฒเธเธฅเนเธฒเธเนเธฒ/เน€เธเธดเธเธเธณเธซเธเธ” (เธเธฃเธฐเธเธณเน€เธ”เธทเธญเธ {gFilt.month})</h3><button type="button" onClick={()=>setOPop({isOpen:false,tasks:[]})}><Icon name="x" size={18}/></button></div><div className="overflow-auto space-y-2 flex-1">{oPop.tasks.map(t=>(<div key={t.id} className="p-3 border border-red-100 bg-red-50/50 rounded-lg flex justify-between items-center"><div><div className="font-bold text-sm text-[#0f2e4a]">{t.project}</div><div className="text-xs text-gray-600">{t.details}</div><div className="text-[10px] text-red-500 mt-1 font-bold">ID: {t.id} | เธเธ: {fDate(t.endDate)} | เธชเธ–เธฒเธเธฐ: {t.status}</div></div><button type="button" onClick={()=>{setOPop({isOpen:false,tasks:[]}); setGilt({...gFilt, date: t.endDate}); setTab('daily');}} className="bg-white border border-red-200 text-red-600 px-3 py-1.5 rounded text-[10px] font-bold shadow-sm">เธเธฑเธ”เธเธฒเธฃ</button></div>))}</div></div></div>}
          
          {cPop.isOpen && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[9999]" onClick={()=>setCPop({isOpen:false, date:null, tasks:[]})}>
              <div className="bg-white rounded-xl shadow-2xl p-5 w-full max-w-lg max-h-[80vh] flex flex-col animate-in" onClick={e=>e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                  <h3 className="font-bold text-[#0f2e4a] flex items-center"><Icon name="calendar" size={18} className="mr-2 text-[#bca374]"/> เธเธฒเธเธเธฃเธฐเธเธณเธงเธฑเธเธ—เธตเน {fDate(cPop.date)}</h3>
                  <button type="button" onClick={()=>setCPop({isOpen:false, date:null, tasks:[]})} className="text-gray-400 hover:text-gray-700"><Icon name="x" size={18}/></button>
                </div>
                <div className="overflow-auto space-y-2 flex-1 pr-1 hide-scrollbar">
                  {cPop.tasks.map(t => {
                    const isOvd = t.overdueStatus==='เน€เธเธดเธเธเธณเธซเธเธ”'||chkOvdTimeAware(t,getTStr());
                    return (
                    <div key={t.id} className="p-3 border border-blue-100 bg-blue-50/30 rounded-lg flex justify-between items-center hover:bg-blue-50 transition-colors">
                      <div>
                        <div className="font-bold text-sm text-[#0f2e4a]">{t.project}</div>
                        <div className="text-xs text-gray-600 line-clamp-1">{t.details}</div>
                        <div className="text-[10px] mt-1 font-bold">
                          <span className="text-gray-400">ID: {t.id}</span>
                          <span className="mx-1 text-gray-300">|</span>
                          <span className={t.status==='เธเธเธเธฒเธ'?'text-green-600':isOvd?'text-red-600':'text-amber-600'}>
                            เธชเธ–เธฒเธเธฐ: {t.status} {(isOvd && t.status!=='เธเธเธเธฒเธ') ? '(เน€เธเธดเธเธเธณเธซเธเธ”)' : ''}
                          </span>
                        </div>
                      </div>
                      <button type="button" onClick={()=>{
                        setCPop({isOpen:false, date:null, tasks:[]});
                        setGilt({...gFilt, date: cPop.date});
                        setTab('daily');
                      }} className="bg-white border border-blue-200 text-blue-700 px-3 py-1.5 rounded text-[10px] font-bold shadow-sm hover:bg-blue-100 whitespace-nowrap ml-2">
                        เธเธฑเธ”เธเธฒเธฃเธเธฒเธ
                      </button>
                    </div>
                  )})}
                </div>
              </div>
            </div>
          )}

          {tMod && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[9999]">
              <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="bg-[#0f2e4a] p-4 flex justify-between text-white">
                  <h3 className="font-bold">{eTask?'เนเธเนเนเธ':'เน€เธเธดเนเธก'}เธเธฒเธเธเธฃเธฐเธเธณเธงเธฑเธ</h3>
                  <button type="button" onClick={()=>{setTMod(false);setSReason('');setShowStartReason(false);}}><Icon name="x" size={18}/></button>
                </div>
                <form onSubmit={subT} className="p-5 space-y-3 max-h-[70vh] overflow-auto">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500">เธงเธฑเธเธ—เธตเนเธฃเธฑเธเน€เธฃเธทเนเธญเธ (เธซเนเธฒเธกเนเธเนเนเธเธขเนเธญเธเธซเธฅเธฑเธ)</label>
                    <input type="date" required value={taskForm.receivedDate} onChange={e=>setTaskForm({...taskForm, receivedDate: e.target.value})} disabled={!!eTask} className="w-full border rounded p-2 text-sm bg-gray-50" />
                  </div>
                  <textarea required value={taskForm.details} onChange={e=>setTaskForm({...taskForm, details: e.target.value})} rows="2" placeholder="เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธเธฒเธ..." className="w-full border rounded p-2 text-sm outline-none"></textarea>
                  
                  <div className="flex gap-2">
                    <select required value={taskForm.requester} onChange={e=>setTaskForm({...taskForm, requester: e.target.value})} className="w-1/2 border rounded p-2 text-sm">
                        <option value="">เธเธนเนเนเธเนเธ...</option>{REQ_TYPES.map(r=><option key={r}>{r}</option>)}
                    </select>
                    <select value={taskForm.slaCategory} onChange={e=>setTaskForm({...taskForm, slaCategory: e.target.value})} className="w-1/2 border rounded p-2 text-sm">
                        <option value="">เธซเธกเธงเธ” SLA (เธ–เนเธฒเธกเธต)...</option>{(sets.slas||[]).map(s=><option key={s} value={getProjName(s)}>{getProjName(s)} ({getProjArea(s)} เธงเธฑเธ)</option>)}
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <select required value={taskForm.project} onChange={(e)=>{ const p = (sets.projects||[]).find(x=>getProjName(x)===e.target.value); setTaskForm({...taskForm, project: e.target.value, area: getProjArea(p)}); }} className="w-2/3 border rounded p-2 text-sm">
                        <option value="">เนเธเธฃเธเธเธฒเธฃ (เน€เธฅเธทเธญเธเน€เธเธทเนเธญเธ”เธถเธเธเธทเนเธเธ—เธตเน)...</option>{(sets.projects||[]).map(p=><option key={p} value={getProjName(p)}>{getProjName(p)}</option>)}
                    </select>
                    <input type="text" readOnly value={taskForm.area} placeholder="เธเธทเนเธเธ—เธตเน..." className="w-1/3 border rounded p-2 text-sm bg-gray-100" />
                  </div>

                  <div className="flex gap-2">
                    <div className="w-1/2">
                        <label className="text-[10px] font-bold">เน€เธฃเธดเนเธกเธเธฒเธ</label>
                        <input type="date" required value={taskForm.startDate} onChange={(e)=>{ setTaskForm({...taskForm, startDate: e.target.value}); if(eTask) setShowStartReason(e.target.value !== eTask.startDate); }} className="w-full border rounded p-2 text-sm" />
                    </div>
                    <div className="w-1/2">
                        <label className="text-[10px] font-bold">เธเธณเธซเธเธ”เน€เธชเธฃเนเธ</label>
                        <input type="date" required value={taskForm.endDate} onChange={e=>setTaskForm({...taskForm, endDate: e.target.value})} className="w-full border rounded p-2 text-sm" />
                    </div>
                  </div>
                  
                  {showStartReason && (
                    <div className="mt-2 animate-in"><label className="text-[10px] font-bold text-red-500">เน€เธซเธ•เธธเธเธฅเธ—เธตเนเน€เธฅเธทเนเธญเธเธงเธฑเธเน€เธฃเธดเนเธก (เธเธฑเธเธเธฑเธ) *</label><textarea required value={sRsn} onChange={e=>setSReason(e.target.value)} rows="2" className="w-full border border-red-300 rounded p-2 text-sm outline-none bg-red-50"></textarea></div>
                  )}
                  <div className="text-right mt-4 flex gap-2">
                    <button type="button" onClick={()=>{setTMod(false);setSReason('');setShowStartReason(false);}} className="bg-gray-200 px-4 py-2 rounded text-sm font-bold flex-1">เธขเธเน€เธฅเธดเธ</button>
                    <button type="submit" disabled={showStartReason && !sRsn.trim()} className="bg-[#0f2e4a] text-white px-4 py-2 rounded text-sm font-bold flex-1 disabled:opacity-50">เธเธฑเธเธ—เธถเธ</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {sMod.isOpen && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[9999]">
              <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm">
                <h3 className={`font-bold text-lg mb-3 ${sMod.type==='cancel'?'text-red-500':'text-green-500'}`}>
                  {sMod.type==='cancel'?'เธขเธเน€เธฅเธดเธเธเธฒเธ':'เธขเธทเธเธขเธฑเธเธเธเธเธฒเธ'}
                </h3>
                <div className="space-y-3">
                  {sMod.type==='cancel' && (
                    <div>
                      <label className="text-xs font-bold text-red-500">เน€เธซเธ•เธธเธเธฅเธเธฑเธเธเธฑเธ *</label>
                      <textarea rows="2" className="w-full border rounded p-2 text-sm resize-none bg-red-50" value={sMod.reason} onChange={e=>setSMod({...sMod,reason:e.target.value})}></textarea>
                    </div>
                  )}
                  {sMod.type==='complete' && (
                    <div className="space-y-3">
                      {sMod.isOverdue && (
                        <div>
                          <label className="text-xs font-bold text-red-500">เธชเธฒเน€เธซเธ•เธธเธ—เธตเนเธเธเธเธฒเธเธเนเธฒเธเธงเนเธฒเธเธณเธซเธเธ” (เธเธฑเธเธเธฑเธ) *</label>
                          <textarea rows="2" className="w-full border rounded p-2 text-sm resize-none bg-red-50" placeholder="เธฃเธฐเธเธธเน€เธซเธ•เธธเธเธฅเธ—เธตเนเธเธฒเธเธฅเนเธฒเธเนเธฒ..." value={sMod.overdueReason} onChange={e=>setSMod({...sMod,overdueReason:e.target.value})}></textarea>
                        </div>
                      )}
                      <div>
                        <label className="text-xs font-bold text-green-700">เน€เธฅเธเธ—เธตเนเนเธเธเธฒเธ (เธเธฑเธเธเธฑเธ: เธญเธฑเธเธฉเธฃ 2 เธ•เธฑเธง-เน€เธฅเธ 3 เธ•เธฑเธง-เน€เธฅเธ 7 เธ•เธฑเธง) *</label>
                        <input type="text" placeholder="เธ•เธฑเธงเธญเธขเนเธฒเธ: LH-123-1234567" disabled={sMod.noWO} className={`w-full border rounded p-2 text-sm uppercase ${sMod.noWO ? 'bg-gray-100 border-gray-300 text-gray-400' : 'bg-green-50 border-green-300'}`} value={sMod.workOrderNo} onChange={e=>setSMod({...sMod,workOrderNo:e.target.value.toUpperCase()})} />
                        
                        {!sMod.forceWO && (
                          <label className="flex items-start mt-3 text-xs text-gray-700 bg-gray-50 p-2 rounded border cursor-pointer">
                            <input type="checkbox" checked={sMod.noWO} onChange={e => setSMod({...sMod, noWO: e.target.checked, workOrderNo: ''})} className="mt-0.5 mr-2 accent-[#0f2e4a]" />
                            <span>เธเธญเธเธเธเธฒเธเนเธ”เธขเธขเธฑเธเนเธกเนเนเธชเนเน€เธฅเธเธ—เธตเนเนเธเธเธฒเธ<br/><span className="text-red-500 font-bold text-[10px]">(เธ•เนเธญเธเธเธฅเธฑเธเธกเธฒเนเธชเนเธ เธฒเธขเนเธ 3 เธงเธฑเธ เนเธกเนเน€เธเนเธเธเธฑเนเธเธฃเธฐเธเธเธเธฐเธเธฃเธฐเธ—เธฑเธเธ•เธฃเธฒ "เธญเธญเธเนเธเธเธฒเธเธเนเธฒ")</span></span>
                          </label>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 mt-5">
                  <button type="button" onClick={()=>setSMod({...sMod, isOpen:false, noWO:false, forceWO:false, isOverdue:false, overdueReason:''})} className="flex-1 bg-gray-100 p-2 text-xs font-bold rounded">เธเธดเธ”</button>
                  <button type="button" onClick={cfSt} disabled={(sMod.type==='cancel'&&!sMod.reason.trim()) || (sMod.type==='complete' && !sMod.noWO && !sMod.workOrderNo.trim()) || (sMod.type==='complete' && sMod.isOverdue && !sMod.overdueReason.trim())} className="flex-1 bg-[#0f2e4a] text-white p-2 text-xs font-bold rounded disabled:opacity-50">เธขเธทเธเธขเธฑเธ</button>
                </div>
              </div>
            </div>
          )}
          
          {infView && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[9999]" onClick={()=>setInfView(null)}>
              <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-in" onClick={e=>e.stopPropagation()}>
                <div className="bg-[#0f2e4a] p-4 flex justify-between text-white">
                  <h3 className="font-bold flex items-center"><Icon name="search" size={16} className="mr-2"/> เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธฃเธฑเธเนเธเนเธ</h3>
                  <button type="button" onClick={()=>setInfView(null)}><Icon name="x" size={18}/></button>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-xs border-b pb-3">
                    <div><span className="text-gray-400 font-bold">เธงเธฑเธเธ—เธตเนเนเธเนเธ</span><br/><span className="font-bold text-gray-800">{fDate(infView.date)}</span></div>
                    <div><span className="text-gray-400 font-bold">เธฃเธซเธฑเธชเธญเนเธฒเธเธญเธดเธ</span><br/><span className="font-bold text-gray-800">{infView.id}</span></div>
                    <div><span className="text-gray-400 font-bold">เธเธนเนเนเธเนเธ</span><br/><span className="font-bold text-gray-800">{infView.requesterName}</span></div>
                    <div><span className="text-gray-400 font-bold">เน€เธเธญเธฃเนเธ•เธดเธ”เธ•เนเธญ</span><br/><span className="font-bold text-gray-800">{infView.phone||'-'}</span></div>
                    <div><span className="text-gray-400 font-bold">เนเธเธฃเธเธเธฒเธฃ</span><br/><span className="font-bold text-[#bca374]">{infView.project}</span></div>
                    <div><span className="text-gray-400 font-bold">เธเธทเนเธเธ—เธตเน</span><br/><span className="font-bold text-gray-800">{infView.area}</span></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs mb-2">
                    <div><span className="text-gray-400 font-bold">เธเธฃเธฐเน€เธ เธ—เธเธฒเธ</span><br/><span className="font-bold text-[#0f2e4a]">{infView.jobType||'-'}</span></div>
                    <div><span className="text-gray-400 font-bold">เธเธฃเธดเน€เธงเธ“</span><br/><span className="font-bold text-[#0f2e4a]">{infView.location||'-'}</span></div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg border text-sm shadow-inner">
                    <span className="text-gray-500 font-bold text-xs mb-1 block">เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”:</span>
                    <div className="whitespace-pre-wrap text-gray-700">{infView.details || '-'}</div>
                  </div>
                  <div className="text-right pt-2">
                    <button type="button" onClick={()=>setInfView(null)} className="bg-gray-200 px-6 py-2 rounded-lg text-sm font-bold w-full hover:bg-gray-300 transition">เธเธดเธ”เธซเธเนเธฒเธ•เนเธฒเธ</button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {iMod.isOpen && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[9999]">
              <div className="bg-white rounded-xl shadow-xl p-5 w-full max-w-sm">
                <h3 className={`font-bold mb-3 ${iMod.type==='cancel'?'text-red-500':'text-green-500'}`}>
                  {iMod.type==='cancel'?'เธขเธเน€เธฅเธดเธเนเธเนเธเธเธฒเธ':'เน€เธเธดเธ”เธเธฒเธ'}
                </h3>
                {iMod.type==='open' ? (
                  <input placeholder="เน€เธฅเธ Inform..." className="w-full border rounded p-2 text-sm uppercase" value={iMod.val} onChange={e=>setIMod({...iMod,val:e.target.value})}/>
                ) : (
                  <textarea placeholder="เน€เธซเธ•เธธเธเธฅ..." className="w-full border rounded p-2 text-sm resize-none" value={iMod.val} onChange={e=>setIMod({...iMod,val:e.target.value})}></textarea>
                )}
                <div className="flex gap-2 mt-4">
                  <button type="button" onClick={()=>setIMod({...iMod,isOpen:false})} className="flex-1 bg-gray-100 p-2 text-xs rounded font-bold">เธเธดเธ”</button>
                  <button type="button" onClick={cfInf} disabled={!iMod.val.trim()} className="flex-1 bg-[#0f2e4a] text-white p-2 text-xs rounded font-bold disabled:opacity-50">เธขเธทเธเธขเธฑเธ</button>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* เน€เธเธดเนเธกเนเธเนเธ”เธเธฃเธฃเธ—เธฑเธ”เธเธตเน เน€เธเธทเนเธญเธงเธฒเธ Report เธเนเธญเธเนเธงเนเธชเธณเธซเธฃเธฑเธเนเธซเนเธ”เธถเธเนเธเธเธดเธกเธเน PDF */}
        {PReport()}
        
      </div>
    </React.Fragment>
  );
}
