import {useEffect,useState} from "react";
import {useParams} from "react-router-dom";
import axios from "../../utils/axiosConfig";

import {
MapContainer,
TileLayer,
Marker,
Polyline
} from "react-leaflet";

export default function TechnicianNavigation(){

const {id}=useParams();

const [userPos,setUserPos]=useState(null);
const [techPos,setTechPos]=useState(null);

/* USER LOCATION */
useEffect(()=>{

axios.get(`/tasks/${id}`)
.then(res=>{
const [lng,lat]=res.data.coordinates.coordinates;
setUserPos([lat,lng]);
});

},[id]);

/* TECH LOCATION */
useEffect(()=>{

navigator.geolocation.watchPosition((pos)=>{

setTechPos([
pos.coords.latitude,
pos.coords.longitude
]);

});

},[]);

return(

<div style={{height:"100vh"}}>

{userPos && techPos && (

<MapContainer center={techPos} zoom={14} style={{height:"100%"}}>

<TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>

<Marker position={techPos} />
<Marker position={userPos} />

<Polyline positions={[techPos,userPos]} />

</MapContainer>

)}

</div>

);

}