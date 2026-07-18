import { useState } from "react";
import { motion } from "framer-motion";
import {
Search,
FileText,
MapPin,
Clock,
User
} from "lucide-react";

export default function TaskTable({ tasks }) {

const[search,setSearch]=useState("");

const[statusFilter,setStatusFilter]=useState("");

/* FILTER */

const filteredTasks=tasks.filter(task=>

task.title?.toLowerCase()
.includes(search.toLowerCase())

&&

(statusFilter==="" ||

task.status===statusFilter)

);


/* STATUS */

const statusBadge=status=>{

const styles={

Open:
"bg-blue-100 text-blue-700",

"In Progress":
"bg-yellow-100 text-yellow-700",

Completed:
"bg-green-100 text-green-700"

};

return(

<span
className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status]}`}>

{status}

</span>

);

};


/* URGENCY */

const urgencyBadge=u=>{

if(u==="High")

return" text-red-500 font-semibold";

if(u==="Medium")

return" text-yellow-600";

return"text-green-600";

};


return(

<motion.div

initial={{opacity:0,y:30}}

animate={{opacity:1,y:0}}

className="relative overflow-hidden

rounded-3xl

bg-white/70 backdrop-blur-xl

border border-white/30

shadow-2xl">

{/* Glow */}

<div className="absolute -top-20 -right-20 w-60 h-60

bg-indigo-400 opacity-20 blur-3xl rounded-full"/>


<div className="p-8 relative z-10">


{/* HEADER */}

<div className="flex justify-between flex-wrap gap-4 mb-8">

<div className="flex items-center gap-3">

<FileText className="text-indigo-600"/>

<h2 className="font-semibold text-lg">

Latest Tasks

</h2>

</div>


{/* SEARCH + FILTER */}

<div className="flex gap-4 flex-wrap">

<div className="relative">

<Search size={18}

className="absolute left-3 top-3 text-gray-400"/>

<input

placeholder="Search..."

className="pl-10 pr-4 py-2 rounded-xl

border bg-white

focus:ring-2 focus:ring-indigo-400"

onChange={e=>setSearch(e.target.value)}

/>

</div>


<select

className="px-4 py-2 rounded-xl border"

onChange={e=>setStatusFilter(e.target.value)}>

<option value="">All</option>

<option value="Open">Open</option>

<option value="In Progress">

In Progress

</option>

<option value="Completed">

Completed

</option>

</select>

</div>

</div>



{/* TABLE */}

<div className="overflow-x-auto">

<table className="w-full text-left">

<thead>

<tr className="text-gray-500 border-b">

<th className="py-4">

Task

</th>

<th>Status</th>

<th>Urgency</th>

<th>Location</th>

<th>Posted By</th>

<th>Assigned</th>

<th>Created</th>

</tr>

</thead>



<tbody>

{filteredTasks.length===0?(

<tr>

<td colSpan="7"

className="text-center py-16 text-gray-400">

<FileText

size={40}

className="mx-auto opacity-30"/>

<p>No Tasks</p>

</td>

</tr>

):(


filteredTasks.map((task,i)=>(

<motion.tr

key={task._id}

initial={{opacity:0,y:20}}

animate={{opacity:1,y:0}}

transition={{delay:i*.05}}

whileHover={{

scale:1.01,

backgroundColor:

"rgba(99,102,241,0.05)"

}}

className="border-b last:border-none">

{/* TITLE */}

<td className="py-5 font-semibold">

{task.title}

</td>


{/* STATUS */}

<td>

{statusBadge(task.status)}

</td>


{/* URGENCY */}

<td className={urgencyBadge(task.urgency)}>

⚡ {task.urgency||"Low"}

</td>


{/* LOCATION */}

<td className="text-gray-600">

<div className="flex items-center gap-1">

<MapPin size={14}/>

{task.location||

"—"}

</div>

</td>


{/* POSTED */}

<td>

<div className="flex items-center gap-2">

<div

className="w-7 h-7 rounded-full

bg-gradient-to-r

from-indigo-500

to-purple-600

text-white text-xs

flex items-center

justify-center">

{task.postedBy?.name?.[0] ||

"?"}

</div>

{task.postedBy?.name||

"—"}

</div>

</td>


{/* ASSIGNED */}

<td>

{task.assignedTo?.name||

"Not Assigned"}

</td>


{/* TIME */}

<td className="text-sm text-gray-500">

<div className="flex items-center gap-1">

<Clock size={14}/>

{

new Date(task.createdAt)

.toLocaleDateString()

}

</div>

</td>

</motion.tr>

))

)}

</tbody>

</table>

</div>

</div>

</motion.div>

);

}