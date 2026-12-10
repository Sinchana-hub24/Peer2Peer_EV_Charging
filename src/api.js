const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
export function getToken(){return localStorage.getItem("voltshare_token")}
export function saveToken(token){localStorage.setItem("voltshare_token",token)}
export function clearToken(){localStorage.removeItem("voltshare_token")}
export async function apiRequest(endpoint,options={}){
 const token=getToken();
 const headers={"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{}),...options.headers};
 const response=await fetch(API_BASE_URL+endpoint,{...options,headers});
 const data=await response.json().catch(()=>({}));
 if(!response.ok){if(response.status===401)clearToken();const d=data.detail||data.message;throw new Error(typeof d==="string"?d:JSON.stringify(d||"Request failed ("+response.status+")"))}
 return data;
}
export async function loginUser(email,password,role){
 const data=await apiRequest("/api/auth/login",{method:"POST",body:JSON.stringify({email,password,role})});
 if(!data.access_token)throw new Error("Login did not return a token");saveToken(data.access_token);return data;
}
export async function registerUser(name,email,password,role){
 const data=await apiRequest("/api/auth/register",{method:"POST",body:JSON.stringify({name,email,password,role})});
 if(data.access_token)saveToken(data.access_token);return data;
}
export function getCurrentUser(){return apiRequest("/api/auth/me")}
export function getStations(){return apiRequest("/api/stations")}
export function getMyStations(){return apiRequest("/api/stations/mine")}
export function createStation(data){return apiRequest("/api/stations",{method:"POST",body:JSON.stringify(data)})}
export function updateStationStatus(id,status){return apiRequest("/api/stations/"+id+"/status",{method:"PATCH",body:JSON.stringify({status})})}
export function getMyBookings(){return apiRequest("/api/bookings/mine")}
export function createBooking(data){return apiRequest("/api/bookings",{method:"POST",body:JSON.stringify(data)})}
export function updateBookingStatus(id,status){return apiRequest("/api/bookings/"+id+"/status",{method:"PATCH",body:JSON.stringify({status})})}
export function rescheduleBooking(id,date,time_slot){return apiRequest("/api/bookings/"+id+"/reschedule",{method:"PATCH",body:JSON.stringify({date,time_slot})})}
export function getWallet(){return apiRequest("/api/wallet")}
export function topUpWallet(amount){return apiRequest("/api/wallet/topup",{method:"POST",body:JSON.stringify({amount})})}
export function withdrawWallet(amount){return apiRequest("/api/wallet/withdraw",{method:"POST",body:JSON.stringify({amount})})}
export function getHostEarnings(){return apiRequest("/api/host/earnings")}
export function getKyc(){return apiRequest("/api/kyc")}
export function submitKyc(data){return apiRequest("/api/kyc",{method:"POST",body:JSON.stringify(data)})}
export function reviewKyc(id,status){return apiRequest("/api/kyc/"+id,{method:"PATCH",body:JSON.stringify({status})})}
export function getAdminUsers(){return apiRequest("/api/admin/users")}
export function updateUserStatus(id,status){return apiRequest("/api/admin/users/"+id+"/status",{method:"PATCH",body:JSON.stringify({status})})}
export function getAdminStations(){return apiRequest("/api/admin/stations")}
export function getAdminDashboard(){return apiRequest("/api/admin/dashboard")}
export function getArrayResponse(data){if(Array.isArray(data))return data;return data?.items||data?.stations||data?.bookings||data?.data||[]}
