
    import React from 'react';
    import { NavLink, useNavigate } from 'react-router-dom';
    import { motion } from 'framer-motion';
    import { LayoutDashboard, Users, Upload, LogOut, Search, CalendarClock } from 'lucide-react';
    import { useAuth } from '@/contexts/AuthContext';
    import { toast } from '@/components/ui/use-toast';
    
    const Sidebar = () => {
      const { logout, user } = useAuth();
      const navigate = useNavigate();
    
      const handleLogout = () => {
        logout();
        navigate('/login');
        toast({
          title: "Logged out successfully",
          description: "You have been logged out of the system.",
          className: "info-toast"
        });
      };
    
      const navItems = [
        { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/students', icon: Search, label: 'Students' },
        { to: '/import-export', icon: Upload, label: 'Import/Export' },
        { to: '/yearly-report', icon: CalendarClock, label: 'Yearly Report' }
      ];
    
      return (
        <motion.div
          initial={{ x: -250 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed left-0 top-0 h-full w-64 sidebar-gradient z-40 hidden md:block"
        >
          <div className="flex flex-col h-full">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <img src="https://horizons-cdn.hostinger.com/e5485bd3-8227-4cc1-97b0-ceed6e4bf247/e3844311d7a9a4d52b4013b072bfb4fa.png" alt="North Simcoe Driving School Logo" className="h-8 w-8 object-contain" />
                </div>
                <div>
                  <h1 className="text-xl font-bold gradient-text">North Simcoe</h1>
                  <p className="text-sm text-muted-foreground">Driving School (Management)</p>
                </div>
              </div>
    
              <nav className="space-y-2">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
    
            <div className="mt-auto p-6 border-t">
              <div className="mb-4 p-3 bg-accent rounded-lg">
                <p className="text-sm font-medium text-foreground truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
              
              <button onClick={handleLogout} className="nav-item w-full text-destructive hover:bg-destructive/10">
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </motion.div>
      );
    };
    
    export default Sidebar;
  