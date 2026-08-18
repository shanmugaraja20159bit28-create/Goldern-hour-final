
import { io, Socket } from 'socket.io-client';

const apiUrl = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000`;

class SocketService {
  socket: Socket;
  constructor(){ this.socket=io(apiUrl,{transports:['websocket','polling'],autoConnect:true,reconnection:true}); }
  registerCitizen(citizenId:string){ this.socket.emit('register_citizen',{citizenId}); }
  registerResponder(responderId:string){ this.socket.emit('register_responder',{responderId}); }
  setDuty(responderId:string,onDuty:boolean){ this.socket.emit('set_duty_status',{responderId,status:onDuty?'on_duty':'off_duty'}); }
  onIncidentAlert(cb:(data:any)=>void){ this.socket.on('incident_alert',cb); return ()=>this.socket.off('incident_alert',cb); }
  onIncidentStatus(cb:(data:any)=>void){ this.socket.on('incident_status',cb); return ()=>this.socket.off('incident_status',cb); }
}
export const socketService = new SocketService();

export async function api(path:string, options:RequestInit={}) {
  const base=apiUrl;
  const res=await fetch(`${base}${path}`,{headers:{'Content-Type':'application/json',...(options.headers||{})},...options});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
