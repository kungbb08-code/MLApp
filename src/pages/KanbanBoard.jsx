import React from 'react';
import { getStdProj } from '../utils/helpers';
import { saveTask } from '../services/tasks.service';

export const KanbanBoard = ({ tasks, gFilt, settings, user }) => {
  const cT = tasks.filter(t => t.status === 'จบงาน' && (gFilt.area==='ทั้งหมด'||t.area===gFilt.area) && (gFilt.project==='ทั้งหมด'||t.project===gFilt.project));
  
  const groupTasks = (tList) => {
    const map = {};
    tList.forEach(t => {
      const isWO = !!t.workOrderNo;
      const key = isWO ? `WO_${t.workOrderNo}` : `ID_${t.id}`;
      if(!map[key]) map[key] = { id: key, project: t.project, isWO, woNo: t.workOrderNo, tasks: [] };
      map[key].tasks.push(t);
    });
    return Object.values(map);
  };

  const ubGrp = groupTasks(cT.filter(t => t.billingStatus !== 'ส่งเบิกแล้ว')); 
  const biGrp = groupTasks(cT.filter(t => t.billingStatus === 'ส่งเบิกแล้ว' && (t.billingMonth === gFilt.month || (!t.billingMonth))));

  const moveGroup = (gId, toStatus) => {
    const isWO = gId.startsWith('WO_');
    const keyVal = gId.substring(3);
    const ts = cT.filter(t => isWO ? t.workOrderNo === keyVal : String(t.id) === keyVal);
    ts.forEach(t => {
        saveTask({ ...t, billingStatus: toStatus, billingMonth: toStatus === 'ส่งเบิกแล้ว' ? gFilt.month : null }, user);
    });
  };

  const oDS = (e, id) => e.dataTransfer.setData('text/plain', id);
  const oDp = (e, status) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    if(id) moveGroup(id, status);
  };

  return (
    <div className="space-y-4 animate-in">
       <div className="flex justify-between items-center"><h2 className="text-xl font-bold text-[#0f2e4a]">กระดานส่งเบิก (เดือน {gFilt.month})</h2></div>
       <div className="flex flex-col md:flex-row gap-4 h-[70vh]">
          <div className="flex-1 bg-gray-100 rounded-xl p-3 flex flex-col border" onDragOver={e=>e.preventDefault()} onDrop={e=>oDp(e, 'รอส่งเบิก')}>
            <h3 className="font-bold text-gray-700 mb-3 border-b-2 border-gray-300 pb-2 flex justify-between"><span>รอส่งเบิก / ค้างเบิก</span><span className="bg-gray-200 px-2 rounded-full text-xs">{ubGrp.length} กลุ่ม</span></h3>
            <div className="flex-1 overflow-y-auto space-y-3 hide-scrollbar">
              {ubGrp.map(g => (
                <div key={g.id} draggable onDragStart={e=>oDS(e, g.id)} className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 cursor-move hover:border-blue-400 relative">
                  <div className="flex justify-between items-start mb-2"><span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded text-[10px]">{g.isWO && g.woNo ? `ใบงาน: ${g.woNo}` : `JOB: ${g.tasks[0].id}`}</span><button type="button" onClick={()=>moveGroup(g.id, 'ส่งเบิกแล้ว')} className="md:hidden bg-green-100 text-green-700 px-3 py-1 rounded text-[10px] font-bold shadow-sm active:bg-green-200">ส่งเบิก ➡️</button></div>
                  <div className="font-bold text-[#0f2e4a] text-sm mb-1">{getStdProj(g.project, settings)} <span className="text-xs text-gray-500 font-normal">({g.tasks.length} งาน)</span></div>
                  <div className="space-y-1.5 mt-2">{g.tasks.map((t, i) => (<div key={t.id} className="text-[11px] text-gray-600 bg-gray-50 p-1.5 rounded border border-gray-100"><span className="text-gray-400 font-bold mr-1">#{i+1}</span>{t.details}</div>))}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 bg-green-50 rounded-xl p-3 flex flex-col border border-green-100" onDragOver={e=>e.preventDefault()} onDrop={e=>oDp(e, 'ส่งเบิกแล้ว')}>
            <h3 className="font-bold text-green-700 mb-3 border-b-2 border-green-200 pb-2 flex justify-between"><span>ส่งเบิกแล้ว</span><span className="bg-green-200 px-2 rounded-full text-xs">{biGrp.length} กลุ่ม</span></h3>
            <div className="flex-1 overflow-y-auto space-y-3 hide-scrollbar">
              {biGrp.map(g => (
                <div key={g.id} draggable onDragStart={e=>oDS(e, g.id)} className="bg-white p-3 rounded-lg shadow-sm border border-green-200 cursor-move hover:border-green-400 relative">
                  <div className="flex justify-between items-start mb-2"><span className="bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded text-[10px]">{g.isWO && g.woNo ? `ใบงาน: ${g.woNo}` : `JOB: ${g.tasks[0].id}`}</span><button type="button" onClick={()=>moveGroup(g.id, 'รอส่งเบิก')} className="md:hidden bg-gray-100 text-gray-600 px-3 py-1 rounded text-[10px] font-bold shadow-sm active:bg-gray-200">⬅️ ยกเลิก</button></div>
                  <div className="font-bold text-green-800 text-sm mb-1">{getStdProj(g.project, settings)} <span className="text-xs text-green-600/70 font-normal">({g.tasks.length} งาน)</span></div>
                  <div className="space-y-1.5 mt-2 opacity-70">{g.tasks.map((t, i) => (<div key={t.id} className="text-[11px] text-gray-600 bg-gray-50 p-1.5 rounded border border-gray-100 line-clamp-1"><span className="text-gray-400 font-bold mr-1">#{i+1}</span>{t.details}</div>))}</div>
                </div>
              ))}
            </div>
          </div>
       </div>
    </div>
  )
};
