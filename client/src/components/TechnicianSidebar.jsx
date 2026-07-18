import {
LayoutDashboard,
Briefcase,
DollarSign,
Map,
Clock
} from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";

export default function TechnicianSidebar(){

const navigate = useNavigate();
const location = useLocation();

const isActive = (path) => {
  return location.pathname === path || location.pathname.startsWith(path + "/");
};

return(

<div className="w-72 bg-gradient-to-b from-blue-500 to-indigo-600 text-white p-6 rounded-r-3xl shadow-2xl min-h-screen">

<h2 className="text-xl font-bold mb-12">
CommunityConnect
</h2>

<div className="space-y-6 text-sm">

<MenuItem icon={<LayoutDashboard size={16}/>}
label="Dashboard"
go={()=>navigate("/technician/dashboard")}
active={isActive("/technician/dashboard")}
/>

<MenuItem icon={<Briefcase size={16}/>}
label="Jobs"
go={()=>navigate("/technician/jobs")}
active={isActive("/technician/jobs")}
/>

<MenuItem icon={<Map size={16}/>}
label="Live Map"
go={()=>navigate("/technician/live-map")}
active={isActive("/technician/live-map")}
/>

<MenuItem icon={<DollarSign size={16}/>}
label="Earnings"
go={()=>navigate("/technician/earnings")}
active={isActive("/technician/earnings")}
/>

<MenuItem icon={<Clock size={16}/>}
label="Task History"
go={()=>navigate("/technician/history")}
active={isActive("/technician/history")}
/>

</div>

</div>
);
}

function MenuItem({icon,label,go,active}){
return(
<div onClick={go}
className={`flex items-center gap-3 cursor-pointer p-2 rounded-lg
${active?"bg-white/20":"hover:bg-white/10"}`}>
{icon}
{label}
</div>
);
}