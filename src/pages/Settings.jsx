import React, { useState } from 'react';
import { Icon } from '../components/ui/Icon';
import { getProjName, getProjArea, getTStr, downloadCSV } from '../utils/helpers';

export const Settings = ({ settings, tasks, informs }) => {
  const sets = settings || {};
  const [setUnlk, setSetUnlk] = useState(false);
  const [pwd, setPwd] = useState('');
  const [rCfg, setRConfig] = useState({ type: 'month', val: getTStr().substring(0,7), area: 'ทั้งหมด', project: 'ทั้งหมด' });
  const [sInp, setSInp] = useState({ projects: '', projArea: '', slas: '', slaDays: '', areas: '', jobTypes: '', locations: '' });
  const [emForm, setEmForm] = useState({ email: '', selectedProjs: ['ทั้งหมด'] });

  const totalRows = (tasks?.length || 0) + (informs?.length || 0); 
  const healthPct = Math.min((totalRows / 3000) * 100, 100);
  const healthColor = totalRows < 1500 ? 'bg-green-500' : (totalRows < 2500 ? 'bg-amber-500' : 'bg-red-500');

  const groupedProjects = (sets.projects||[]).reduce((acc, curr) => {
      const p = getProjName(curr), a = getProjArea(curr);
      if (!acc[a]) acc[a] = [];
      acc[a].push({ fullStr: curr, name: p });
      return acc;
  }, {});

  const groupedSlas = (sets.slas||[]).reduce((acc, curr) => {
      const cat = getProjName(curr), days = getProjArea(curr);
      if (!acc[days]) acc[days] = [];
      acc[days].push({ fullStr: curr, name: cat });
      return acc;
  }, {});

  const upS = (k, val) => alert('ระบบบันทึกการตั้งค่ากำลังปรับปรุงจากการ Refactor');
  const dlS = (k, val) => alert('ระบบลบการตั้งค่ากำลังปรับปรุง');
  const clearSList = (k) => alert('ระบบล้างข้อมูลกำลังปรับปรุง');
  
  const toggleEmailProj = (p) => {
    if(p === 'ทั้งหมด') { setEmForm({...emForm, selectedProjs: emForm.selectedProjs.includes('ทั้งหมด') ? [] : ['ทั้งหมด']}); return; }
    let s = emForm.selectedProjs.filter(x => x !== 'ทั้งหมด');
    if(s.includes(p)) s = s.filter(x => x !== p); else s.push(p);
    setEmForm({...emForm, selectedProjs: s.length === 0 ? ['ทั้งหมด'] : s});
  };

  if (!setUnlk) return (
      <div className="bg-white p-8 rounded-xl shadow border text-center max-w-sm mx-auto mt-10">
          <h2 className="text-lg font-bold mb-4">เข้าสู่ระบบแอดมิน</h2>
          <input type="password" placeholder="รหัสผ่าน" className="border p-3 rounded-lg w-full mb-4 text-center tracking-widest text-lg outline-none" value={pwd} onChange={e=>setPwd(e.target.value)} onKeyDown={e=>e.key==='Enter'&&pwd==='1312'&&setSetUnlk(true)} />
          <button type="button" onClick={()=>pwd==='1312'&&setSetUnlk(true)} className="bg-[#0f2e4a] text-white px-4 py-2 rounded-lg w-full font-bold">ยืนยัน</button>
      </div>
  );

  return (
    <div className="space-y-6 animate-in pb-10">
      <div className="bg-white p-6 rounded-xl border shadow-sm border-t-4 border-[#bca374]">
        <h3 className="font-bold text-lg mb-4 flex items-center"><Icon name="fileText" size={20} className="mr-2 text-[#0f2e4a]"/> ส่งออกรายงานสรุป (PDF)</h3>
        <div className="flex flex-wrap gap-4 items-end bg-gray-50 p-4 rounded-lg border">
          <div><label className="text-xs font-bold block mb-1">รูปแบบ</label><select className="border rounded px-3 py-2 text-sm" value={rCfg.type} onChange={e=>setRConfig({...rCfg, type:e.target.value})}><option value="month">รายเดือน</option><option value="year">รายปี</option></select></div>
          <div><label className="text-xs font-bold block mb-1">{rCfg.type==='month'?'เดือน':'ปี'}</label>{rCfg.type==='month'?<input type="month" className="border rounded px-3 py-2 text-sm" value={rCfg.val} onChange={e=>setRConfig({...rCfg, val:e.target.value})} />:<input type="number" className="border rounded px-3 py-2 text-sm w-24" value={rCfg.val.substring(0,4)} onChange={e=>setRConfig({...rCfg, val:`${e.target.value}-01`})} />}</div>
          <div><label className="text-xs font-bold block mb-1">พื้นที่</label><select className="border rounded px-3 py-2 text-sm" value={rCfg.area} onChange={e=>setRConfig({...rCfg, area:e.target.value})}><option value="ทั้งหมด">ทั้งหมด</option>{(sets.areas||[]).map(a=><option key={a}>{a}</option>)}</select></div>
          <div><label className="text-xs font-bold block mb-1">โครงการ</label><select className="border rounded px-3 py-2 text-sm" value={rCfg.project} onChange={e=>setRConfig({...rCfg, project:e.target.value})}><option value="ทั้งหมด">ทั้งหมด</option>{(sets.projects||[]).map(p=><option key={p}>{getProjName(p)}</option>)}</select></div>
          <button type="button" onClick={()=>window.print()} className="bg-[#0f2e4a] text-white px-6 py-2 rounded-lg text-sm font-bold shadow flex items-center ml-auto hover:bg-[#1a3f63]"><Icon name="download" size={16} className="mr-2"/> พิมพ์ PDF</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl border shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm text-[#0f2e4a]">จัดกลุ่มโครงการตามพื้นที่</h3>
            <button type="button" onClick={()=>clearSList('projects')} className="text-xs text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded flex items-center"><Icon name="trash" size={14} className="mr-1"/>ลบทั้งหมด</button>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[400px] pr-2 hide-scrollbar space-y-3 border border-gray-100 p-3 rounded">
            {Object.keys(groupedProjects).map(area => (
              <div key={area} className="border rounded-lg overflow-hidden shadow-sm">
                <div className="bg-gray-100 px-3 py-2 text-xs font-bold text-[#0f2e4a] border-b">{area || 'ไม่ได้ระบุพื้นที่'}</div>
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
        </div>
        
        <div className="bg-white p-5 rounded-xl border shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-sm text-[#0f2e4a]">หมวดงาน ➡️ กรอบเวลา (SLA)</h3></div>
          <div className="flex-1 overflow-y-auto max-h-[400px] pr-2 hide-scrollbar space-y-3 border border-gray-100 p-3 rounded">
            {Object.keys(groupedSlas).sort((a,b)=>Number(a)-Number(b)).map(days => (
              <div key={days} className="border rounded-lg overflow-hidden shadow-sm">
                <div className="bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900 border-b flex justify-between items-center">
                  <span>⏳ {days} วัน</span>
                  <span className="bg-white text-amber-700 px-2 py-0.5 rounded text-[10px] shadow-sm">{groupedSlas[days].length} รายการ</span>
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
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-xl border shadow-sm border-t-4 border-[#0f2e4a]">
        <h3 className="font-bold text-lg mb-4 flex items-center"><Icon name="database" size={20} className="mr-2 text-[#0f2e4a]"/> ศูนย์จัดการข้อมูล (Data Center)</h3>
        <div className="mb-5 bg-gray-50 p-4 rounded-lg border flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex-1 w-full">
            <div className="flex justify-between text-xs font-bold mb-2 text-gray-700"><span>ปริมาณข้อมูลรวมระบบ</span><span>{totalRows} รายการ</span></div>
            <div className="w-full bg-gray-200 rounded-full h-3"><div className={`${healthColor} h-3 rounded-full transition-all duration-500`} style={{width: `${healthPct}%`}}></div></div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={()=>downloadCSV(tasks, `Tasks_Backup_${getTStr()}.csv`)} className="flex-1 bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2.5 rounded-lg text-xs font-bold shadow-sm">สำรองข้อมูลงาน (CSV)</button>
          <button type="button" onClick={()=>downloadCSV(informs, `InformJobs_Backup_${getTStr()}.csv`)} className="flex-1 bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2.5 rounded-lg text-xs font-bold shadow-sm">สำรองแจ้งเปิดงาน (CSV)</button>
        </div>
      </div>
    </div>
  );
};
