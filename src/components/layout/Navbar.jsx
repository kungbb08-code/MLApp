import { Link, useLocation } from 'react-router-dom';
import { Icon } from '../ui/Icon';

export const Navbar = () => {
  const location = useLocation();

  const navItems = [
    { id: 'dashboard', label: 'ภาพรวม', icon: 'layoutDashboard', path: '/' },
    { id: 'daily', label: 'งานประจำวัน', icon: 'calendarCheck', path: '/daily' },
    { id: 'monthly', label: 'ปฏิทิน', icon: 'calendar', path: '/monthly' },
    { id: 'inform', label: 'แจ้งเปิดงาน', icon: 'bell', path: '/inform' },
    { id: 'kanban', label: 'กระดานเบิก', icon: 'kanban', path: '/kanban' },
    { id: 'settings', label: 'ตั้งค่า/ส่งออก', icon: 'settings', path: '/settings' },
  ];

  return (
    <nav className="bg-[#0f2e4a] text-white p-4 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2 font-bold text-xl tracking-wide">
          <Icon name="checkCircle" size={28} className="text-[#bca374]" />
          <span>LH <span className="text-[#bca374]">Task-Flow</span></span>
        </div>
        
        <div className="hidden md:flex space-x-1">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.id} 
                to={item.path}
                className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-white/20 text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon name={item.icon} size={16} className="mr-2" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
