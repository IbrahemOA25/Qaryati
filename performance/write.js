import http from 'k6/http';import {check,sleep} from 'k6';
export const options={vus:3,duration:'30s'};
export default function(){const r=http.post((__ENV.BASE_URL||'http://localhost:3000')+'/api/v1/villages',JSON.stringify({nameAr:'Test '+__VU+'-'+__ITER,governorateId:__ENV.GOVERNORATE_ID}),{headers:{'Content-Type':'application/json',Authorization:'Bearer '+__ENV.TOKEN}});check(r,{'created':x=>x.status===201});sleep(1);}
