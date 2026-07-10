import { Icon } from '../../components/ui/Icon';
import { SimplePieChart } from '../../components/charts/SimplePieChart';

export const Dashboard = ({ tasks, gFilt, settings }) => {
  const getTStr = () => new Date().toISOString().split('T')[0];
  const tS = getTStr(); 

  const THEME = { primary: '#0f2e4a', secondary: '#bca374', danger: '#dc3545', success: '#28a745' };

  // Utility to check overdue logic
  const chkOvdTimeAware = (t, rD = tS) => { 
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

  const aT = tasks.filter(t => t.status !== 'ยกเลิก' && (gFilt.area==='ทั้งหมด'||t.area===gFilt.area) && (gFilt.project==='ทั้งหมด'||t.project===gFilt.project));
  const dy = aT.filter(t => (tS >= t.startDate && tS <= t.endDate) || (t.status !== 'จบงาน' && chkOvdTimeAware(t, tS)));
  const mt = aT.filter(t => t.startDate && t.startDate.startsWith(gFilt.month));
  const ov = mt.filter(t => t.overdueStatus === 'เกินกำหนด' || t.overdueStatus === 'ออกใบงานช้า' || chkOvdTimeAware(t, tS));
  
  const getChartData = (arr) => [
    {name:'จบงาน(ในกำหนด)', value: arr.filter(t=>t.status==='จบงาน' && !(t.overdueStatus==='เกินกำหนด'||t.overdueStatus==='ออกใบงานช้า'||chkOvdTimeAware(t,tS))).length, color:THEME.success},
    {name:'ดำเนินการ', value: arr.filter(t=>t.status!=='จบงาน' && !(t.overdueStatus==='เกินกำหนด'||t.overdueStatus==='ออกใบงานช้า'||chkOvdTimeAware(t,tS))).length, color:THEME.secondary},
    {name:'ล่าช้า/เกินกำหนด', value: arr.filter(t=>t.overdueStatus==='เกินกำหนด'||t.overdueStatus==='ออกใบงานช้า'||chkOvdTimeAware(t,tS)).length, color:THEME.danger}
  ];

  return (
    <div className="space-y-6 animate-in">
      <h2 className="text-xl font-bold text-[#0f2e4a] flex items-center">
        <Icon name="layoutDashboard" size={20} className="mr-2"/> ภาพรวม (เดือน {gFilt.month})
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {l:'ปริมาณงานรวม', v:mt.length, i:'listTodo', c:THEME.primary}, 
          {l:'งานวันนี้', v:dy.length, i:'calendar', c:THEME.secondary}, 
          {l:'งานล่าช้า/เกินกำหนด', v:ov.length, i:'alertTriangle', c:THEME.danger, clk:true}
        ].map((x,i) => (
          <div key={i} className={`bg-white p-6 rounded-xl shadow-sm border-l-[6px] flex justify-between items-center ${x.clk?'cursor-pointer hover:shadow-md border-red-500':'border-[#0f2e4a]'}`}>
            <div>
              <div className="text-xs text-gray-500 font-bold mb-1">
                {x.l} {x.clk && <span className="text-[9px] text-red-500 bg-red-50 px-1 rounded">(คลิกดู)</span>}
              </div>
              <div className="text-3xl font-black">{x.v}</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-full"><Icon name={x.i} size={24} color={x.c}/></div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <SimplePieChart data={getChartData(dy)} title="สถานะงานวันนี้"/>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <SimplePieChart data={getChartData(mt)} title="สถานะเดือนนี้"/>
        </div>
      </div>
    </div>
  );
};
