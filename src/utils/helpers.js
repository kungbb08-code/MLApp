export const getTStr = () => new Date().toISOString().split('T')[0];
export const getMStr = () => getTStr().slice(0, 7);
export const fDate = (ds) => { if (!ds) return ''; const d = new Date(ds); return isNaN(d.getTime()) ? String(ds) : d.toLocaleDateString('th-TH', { year:'numeric', month:'short', day:'numeric' }); };
export const pYMD = (v) => { if(!v) return ''; const d = new Date(v); return isNaN(d.getTime()) ? String(v).trim().substring(0,10) : `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export const parseTimeForInput = (timeStr) => { if (!timeStr) return "17:30"; const m = String(timeStr).match(/^(\d{1,2}):(\d{2})/); return m ? `${m[1].padStart(2, '0')}:${m[2]}` : "17:30"; };
export const downloadCSV = (data, filename) => { if(!data || !data.length) return alert('ไม่มีข้อมูล'); const keys = Array.from(new Set(data.flatMap(Object.keys))); const csv = [ keys.join(','), ...data.map(r => keys.map(k => `"${String(r[k]||'').replace(/"/g, '""')}"`).join(',')) ].join('\n'); const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = filename; link.click(); };

export const getProjName = (str) => str ? String(str).split('|')[0] : '';
export const getProjArea = (str) => str ? String(str).split('|')[1] || '' : '';

export const getStdProj = (raw, settings) => {
    if(!raw) return "ไม่ระบุ";
    const clean = String(raw).split('|')[0].replace(/[\s\-]/g, '').toLowerCase();
    const found = (settings.projects || []).find(p => getProjName(p).replace(/[\s\-]/g, '').toLowerCase() === clean);
    return found ? getProjName(found) : String(raw).split('|')[0].trim();
};

export const chkOvdTimeAware = (t, settings, rD = getTStr()) => { 
    if (!t.endDate || t.status === 'ยกเลิก') return false; 
    if (t.status === 'จบงาน') return (t.completedDate || '') > t.endDate; 
    if (rD > t.endDate) return true;
    if (rD === t.endDate) {
      const now = new Date(), cH = now.getHours(), cM = now.getMinutes();
      const tP = (settings.overdueTime || "17:30").split(":");
      const tH = parseInt(tP[0] || 17), tM = parseInt(tP[1] || 30);
      if (cH > tH || (cH === tH && cM >= tM)) return true;
    }
    return false; 
};

export const getTargetEms = (projName, settings) => {
    return (settings.emails || []).filter(e => {
        const p = e.split('|'); if(p.length < 2) return true;
        const pjList = p[1].split(','); 
        const cleanPjList = pjList.map(name => name.split('|')[0].trim());
        return cleanPjList.includes('ทั้งหมด') || cleanPjList.includes(projName.split('|')[0].trim());
    }).map(e => e.split('|')[0]);
};
