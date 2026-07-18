import {useEffect,useState} from "react";
import axios from "../../utils/axiosConfig";
import {useNavigate} from "react-router-dom";

export default function TechnicianMap(){

const[tasks,setTasks]=useState([]);

const navigate=useNavigate();

useEffect(()=>{

axios.get("/tasks/matching")
.then(res=>setTasks(res.data||[]));

},[]);

return(

<div className="p-10">

<h2 className="text-3xl font-bold mb-6">

Nearby Jobs Map

</h2>

<iframe

title="map"

src="https://www.openstreetmap.org/export/embed.html?bbox=75.82%2C25.17%2C75.86%2C25.21&layer=mapnik"

className="w-full h-[400px]
rounded-xl mb-8"/>

<div className="grid md:grid-cols-3 gap-6">

{tasks.map(task=>(

<div key={task._id}

onClick={()=>navigate(
`/technician/task/${task._id}`
)}

className="cursor-pointer
bg-indigo-50 p-5 rounded-xl">

<h4 className="font-semibold">

{task.title}

</h4>

<p>

{task.location}

</p>

<p className="text-indigo-600">

₹{task.reward}

</p>

</div>

))}

</div>

</div>

);

}