import { Icon } from '../ui/Icon';

export const FilterBar = ({ tab, iTab, gFilt, setGilt, settings }) => {
  if (tab === 'settings') return null;

  const getProjName = (str) => str ? String(str).split('|')[0] : '';

  return (
    <div className="bg-white border-b px-4 md:px-6 py-3 flex flex-wrap gap-3 items-center text-sm shadow-sm z-10 sticky top-14">
      <span className="font-bold text-gray-500 mr-2">
        <Icon name="filter" size={16} className="inline mr-1" /> ตัวกรอง:
      </span>
      
      {tab !== 'daily' ? (
        <input 
          type="month" 
          value={gFilt.month} 
          onChange={e => setGilt({...gFilt, month: e.target.value})} 
          className="border rounded px-3 py-1.5 outline-none bg-gray-50 focus:ring-1 focus:ring-[#0f2e4a]" 
        />
      ) : (
        <input 
          type="date" 
          value={gFilt.date} 
          onChange={e => setGilt({...gFilt, date: e.target.value})} 
          className="border rounded px-3 py-1.5 outline-none bg-gray-50 focus:ring-1 focus:ring-[#0f2e4a]" 
        />
      )}
      
      <select 
        value={gFilt.area} 
        onChange={e => setGilt({...gFilt, area: e.target.value})} 
        className="border rounded px-3 py-1.5 outline-none bg-gray-50 focus:ring-1 focus:ring-[#0f2e4a]"
      >
        <option value="ทั้งหมด">ทุกพื้นที่</option>
        {(settings.areas || []).map(a => <option key={a}>{a}</option>)}
      </select>
      
      <select 
        value={gFilt.project} 
        onChange={e => setGilt({...gFilt, project: e.target.value})} 
        className="border rounded px-3 py-1.5 outline-none bg-gray-50 focus:ring-1 focus:ring-[#0f2e4a]"
      >
        <option value="ทั้งหมด">ทุกโครงการ</option>
        {(settings.projects || []).map(p => <option key={p}>{getProjName(p)}</option>)}
      </select>
      
      {tab === 'inform' && iTab === 'manage' && (
        <select 
          value={gFilt.status} 
          onChange={e => setGilt({...gFilt, status: e.target.value})} 
          className="border rounded px-3 py-1.5 outline-none bg-gray-50 focus:ring-1 focus:ring-[#0f2e4a]"
        >
          <option value="ทั้งหมด">ทุกสถานะ</option>
          <option value="รอดำเนินการ">รอดำเนินการ</option>
          <option value="เปิด Inform Job แล้ว">เปิดงานแล้ว</option>
        </select>
      )}
    </div>
  );
};
