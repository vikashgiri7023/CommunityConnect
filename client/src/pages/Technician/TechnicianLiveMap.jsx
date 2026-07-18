import { useParams } from "react-router-dom";
import { useEffect,useState,useRef } from "react";
import axios from "../../utils/axiosConfig";
import socket from "../../socket";

import {
MapContainer,
TileLayer,
Marker,
Popup,
Polyline,
useMap
} from "react-leaflet";

import L from "leaflet";

import {
LayoutDashboard,
Briefcase,
DollarSign,
Map as MapIcon
} from "lucide-react";

import { useNavigate } from "react-router-dom";


function FollowMap({pos}){
const map=useMap();
useEffect(()=>{
if(pos){
map.flyTo(pos,13,{duration:1.3});
}
},[pos]);
return null;
}


export default function TechnicianLiveMap(){
   const { id } = useParams();   // ✅ ADD THIS
   

const navigate=useNavigate();

const[tasks,setTasks]=useState([]);
const[myLocation,setMyLocation]=useState(null);
const[currentTaskId,setCurrentTaskId]=useState(null);
const[taskLocation,setTaskLocation]=useState(null);

const watchRef=useRef(null);

/* ⭐ NEW REF */
const markerRef = useRef(null);

useEffect(()=>{
  fetchMatching();
  fetchActiveTask();
},[id]);   // ✅ ADD id dependency

useEffect(()=>{

  if(currentTaskId){
    console.log("TRACKING START:", currentTaskId);
    startTracking();
  }

  return ()=>{
    if(watchRef.current){
      navigator.geolocation.clearWatch(watchRef.current);
    }
  };

},[currentTaskId]);


const fetchActiveTask = async () => {
  try {

    // ⭐ NEW (specific task fetch)
    if(!id) return;

    const res = await axios.get(`/tasks/${id}`);

    setCurrentTaskId(res.data?._id);

    if(res.data?.coordinates){
      const [lng,lat] = res.data.coordinates.coordinates;
      setTaskLocation([lat,lng]);
    }

  } catch(e){}
};


const fetchMatching=async()=>{
try{
const res=
await axios.get("/tasks/matching");
setTasks(res.data||[]);
}catch(e){
console.log(e);
}
};


const startTracking=()=>{
watchRef.current=
navigator.geolocation.watchPosition(

async(pos)=>{

const coords=[
pos.coords.latitude,
pos.coords.longitude
];

setMyLocation(coords);

/* ⭐ MARKER SMOOTH ANIMATION */
if(markerRef.current){

const marker = markerRef.current;

const start = marker.getLatLng();
const end = L.latLng(coords[0],coords[1]);

let step = 0;

const animate = () => {

step += 0.02;

const lat =
start.lat + (end.lat - start.lat) * step;

const lng =
start.lng + (end.lng - start.lng) * step;

marker.setLatLng([lat,lng]);

if(step < 1){
requestAnimationFrame(animate);
}

};

animate();

}


if(currentTaskId){

try{
await axios.put(
`/tasks/${currentTaskId}/live-location`,
{
lat:coords[0],
lng:coords[1]
}
);
}catch(e){}

}

socket.emit(
"technician-location",
{
lat:coords[0],
lng:coords[1],
taskId:currentTaskId
}
);

},

(err)=>{
console.log(err);
},

{
enableHighAccuracy:true,
timeout:10000,
maximumAge:0
}

);

};

/* ⭐ FAKE MOVE TEST (ONLY FOR TESTING) */
useEffect(()=>{

if(!currentTaskId) return;

const timer = setTimeout(()=>{

axios.put(`/tasks/${currentTaskId}/live-location`,{
   lat:28.7041,
   lng:77.1025
});

console.log("FAKE MOVE SENT");

},5000);

return ()=> clearTimeout(timer);

},[currentTaskId]);
/* ICONS */

const techIcon=new L.Icon({
iconUrl:
"https://cdn-icons-png.flaticon.com/512/149/149071.png",
iconSize:[38,38]
});
const userIcon = new L.Icon({
iconUrl:"https://cdn-icons-png.flaticon.com/512/684/684908.png",
iconSize:[40,40]
});

const jobIcon=new L.Icon({
iconUrl:
"https://cdn-icons-png.flaticon.com/512/854/854878.png",
iconSize:[32,32]
});


return(

<div className="flex min-h-screen bg-gradient-to-br from-blue-100 via-indigo-50 to-blue-200">

<div className="w-72 bg-gradient-to-b from-blue-500 to-indigo-600 text-white p-6 rounded-r-3xl shadow-2xl">

<h2 className="text-xl font-bold mb-12 leading-tight">
CommunityConnect
</h2>

<div className="space-y-6 text-sm">

<MenuItem
icon={<LayoutDashboard size={16}/>}
label="Dashboard"
go={()=>navigate("/technician/dashboard")}
/>

<MenuItem
icon={<Briefcase size={16}/>}
label="Jobs"
go={()=>navigate("/technician/jobs")}
/>

<MenuItem
icon={<MapIcon size={16}/>}
label="Live Map"
active
/>

<MenuItem
icon={<DollarSign size={16}/>}
label="Earnings"
go={()=>navigate("/technician/earnings")}
/>

</div>

</div>


<div className="flex-1 p-10">

<h2 className="text-4xl font-bold mb-6">
🚀 Live Nearby Jobs Map
</h2>

{!myLocation&&(
<p>Detecting your location...</p>
)}

{myLocation&&(
<div className="rounded-3xl overflow-hidden shadow-2xl border">

<MapContainer
center={myLocation}
zoom={13}
style={{height:"650px"}}
>

<FollowMap pos={myLocation}/>

<TileLayer
url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
/>

{/* ⭐ TECH MARKER WITH REF */}
<Marker
position={myLocation}
icon={techIcon}
ref={markerRef}>
<Popup>🚀 You (Technician)</Popup>
</Marker>

{taskLocation && myLocation && (
<>
<Polyline
positions={[myLocation,taskLocation]}
pathOptions={{
color:"blue",
weight:6,
dashArray:"10,10"
}}
/>

<Marker position={taskLocation} icon={userIcon}>
<Popup>🏠 Customer Location</Popup>
</Marker>
</>
)}

{tasks.map(task=>{

if(
!task.coordinates ||
!task.coordinates.coordinates
){
return null;
}

const [lng,lat]=
task.coordinates.coordinates;

return(

<Marker
key={task._id}
position={[lat,lng]}
icon={jobIcon}
>

<Popup>
<div>
<h4 className="font-semibold">{task.title}</h4>
<p>₹{task.reward}</p>

{task.matchScore!==undefined&&(
<p style={{color:"green",fontWeight:"600"}}>
Match : {task.matchScore}%
</p>
)}

<button
onClick={()=>navigate(
`/technician/task/${task._id}`
)}
className="bg-indigo-600 text-white px-3 py-1 rounded mt-2">
View Task
</button>

</div>
</Popup>

</Marker>

);

})}

</MapContainer>

</div>
)}

</div>

</div>

);

}



function MenuItem({icon,label,go,active}){
return(
<div
onClick={go}
className={`flex items-center gap-3 cursor-pointer p-2 rounded-lg
${active?"bg-white/20":"hover:bg-white/10"}
`}>
{icon}
{label}
</div>
);
}