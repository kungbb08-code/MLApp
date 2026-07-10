export const SimplePieChart = ({ data, title }) => {
  let cP = 0; 
  const t = data.reduce((s, i) => s + i.value, 0); 
  const getC = (p) => [Math.cos(2*Math.PI*p), Math.sin(2*Math.PI*p)];
  
  return (
    <div className="flex flex-col items-center w-full">
      <h3 className="text-sm font-bold mb-4 text-[#0f2e4a]">{title}</h3>
      {t === 0 ? (
        <div className="w-32 h-32 rounded-full border-4 flex items-center justify-center text-xs text-gray-400">
          ไม่มีข้อมูล
        </div>
      ) : (
        <svg viewBox="-1 -1 2 2" className="w-32 h-32 -rotate-90">
          {data.map((s, i) => { 
            if(s.value===0) return null; 
            const [sX, sY] = getC(cP); 
            cP += s.value/t; 
            const [eX, eY] = getC(cP); 
            if(s.value===t) return <circle key={i} cx="0" cy="0" r="1" fill={s.color} />; 
            return (
              <path key={i} d={`M ${sX} ${sY} A 1 1 0 ${s.value/t>0.5?1:0} 1 ${eX} ${eY} L 0 0`} fill={s.color}>
                <title>{s.name}: {s.value}</title>
              </path>
            ); 
          })}
          <circle cx="0" cy="0" r="0.6" fill="white" />
        </svg>
      )}
      <div className="flex flex-wrap justify-center gap-3 mt-4 text-xs">
        {data.map((item, i) => (
          <div key={i} className="flex items-center">
            <span className="w-3 h-3 rounded-full mr-1" style={{backgroundColor: item.color}}></span>
            {item.name} ({item.value})
          </div>
        ))}
      </div>
    </div>
  );
};
