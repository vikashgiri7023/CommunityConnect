import {useEffect,useState} from "react";
import {useParams} from "react-router-dom";
import axios from "../../utils/axiosConfig";
import socket from "../../socket";

import {
MapContainer,
TileLayer,
Marker,
Polyline,
Popup
} from "react-leaflet";

import L from "leaflet";

export default function UserLiveTracking(){

const {id}=useParams();

const [techPos,setTechPos]=useState(null);
const [userPos,setUserPos]=useState(null);

/* ⭐ ICONS */
const userIcon = new L.Icon({
  iconUrl:"https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize:[40,40]
});

const techIcon=new L.Icon({
  iconUrl:"https://cdn-icons-png.flaticon.com/512/149/149071.png",
  iconSize:[40,40]
});

/* ⭐ DISTANCE CALC */
const getDistance = () => {
  if(!userPos || !techPos) return null;

  const R = 6371;
  const dLat = (techPos[0] - userPos[0]) * Math.PI / 180;
  const dLng = (techPos[1] - userPos[1]) * Math.PI / 180;

  const a =
    Math.sin(dLat/2)**2 +
    Math.cos(userPos[0]*Math.PI/180) *
    Math.cos(techPos[0]*Math.PI/180) *
    Math.sin(dLng/2)**2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return (R * c).toFixed(2);
};

/* ⭐ INITIAL FETCH */
useEffect(()=>{

axios.get(`/tasks/${id}`)
.then(res=>{

if(res.data?.coordinates){
const [lng,lat]=res.data.coordinates.coordinates;
setUserPos([lat,lng]);
}

if(res.data?.liveTracking){
setTechPos([
res.data.liveTracking.currentLat,
res.data.liveTracking.currentLng
]);
}

});

},[id]);

/* ⭐ SOCKET LIVE */
useEffect(()=>{

socket.emit("joinTracking", id);

socket.on("technician-location",(data)=>{
if(data.taskId===id){
setTechPos([data.lat,data.lng]);
}
});

return ()=>{
socket.off("technician-location");
};

},[id]);

return(

<div style={{height:"100vh", position:"relative"}}>

{/* ⭐ DISTANCE BOX */}
{userPos && techPos && (
<div style={{
position:"absolute",
top:20,
right:20,
zIndex:1000,
background:"#fff",
padding:"10px 15px",
borderRadius:"10px",
boxShadow:"0 4px 10px rgba(0,0,0,0.2)",
fontWeight:"600"
}}>
📏 Distance: {getDistance()} km
</div>
)}

{userPos && (

<MapContainer
center={techPos || userPos}
zoom={14}
style={{height:"100%"}}
>

<TileLayer
url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
/>

{/* 🏠 USER */}
<Marker position={userPos} icon={userIcon}>
<Popup>🏠 Your Location</Popup>
</Marker>

{/* 🚀 TECH */}
{techPos && (
<Marker position={techPos} icon={techIcon}>
<Popup>🚀 Technician Live Location</Popup>
</Marker>
)}

{/* 📍 ROUTE */}
{userPos && techPos && (
<Polyline
positions={[userPos,techPos]}
pathOptions={{
color:"blue",
weight:6,
dashArray:"10,10"
}}
/>
)}

</MapContainer>

)}

</div>

);

}