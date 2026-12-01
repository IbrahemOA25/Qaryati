import http from 'k6/http';import {check,sleep} from 'k6';
export const options={vus:5,duration:'30s'};
export default function(){const r=http.get((__ENV.BASE_URL||'http://localhost:3000')+'/api/v1/villages?limit=20&search=Test');check(r,{'read 200':x=>x.status===200});sleep(1);}
