const ChartCard = ({ title, data, color, icon }) => {
    const maxValue = Math.max(...data.map(d => d.value));
  
    return (
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${color}20` }}>
            <div style={{ color }}>{icon}</div>
          </div>
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        </div>
  
        <div className="space-y-3">
          {data.map((item, index) => (
            <div key={index}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-600">{item.name}</span>
                <span className="font-medium text-slate-900">{item.value}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(item.value / maxValue) * 100}%`,
                    backgroundColor: color
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  export default ChartCard;
  