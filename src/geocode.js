import {HttpError} from './errors.js';
const cache=new Map();let last=0;let active=false;
export async function geocode(query,fetcher=fetch){
 const key=query.trim().toLowerCase();const hit=cache.get(key);
 if(hit&&Date.now()-hit.time<86400000)return hit.data;
 if(active||Date.now()-last<1100)throw new HttpError(429,'GEOCODER_LIMIT','Try again later');
 active=true;last=Date.now();
 try{
 const url=new URL('https://nominatim.openstreetmap.org/search');url.searchParams.set('q',query);url.searchParams.set('format','jsonv2');url.searchParams.set('limit','5');
 const response=await fetcher(url,{headers:{'User-Agent':process.env.GEOCODER_USER_AGENT||'QaryatiAcademic/1.0'},signal:AbortSignal.timeout(5000)});
 if(!response.ok)throw Error('Provider failure');
 const data=await response.json();if(cache.size>=500)cache.delete(cache.keys().next().value);cache.set(key,{time:Date.now(),data});return data;
 }catch{throw new HttpError(503,'GEOCODER_UNAVAILABLE','Geocoding provider unavailable');}finally{active=false;}
}
