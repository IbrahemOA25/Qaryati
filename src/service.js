import {db} from './db.js';
export async function mutate(model,actor,action,id,data){
 return db.$transaction(async tx=>{
  const before=action==='CREATE'?null:await tx[model].findUniqueOrThrow({where:{id}});
  const after=action==='CREATE'?await tx[model].create({data}):action==='DELETE'?(await tx[model].delete({where:{id}}),null):await tx[model].update({where:{id},data});
  await tx.auditLog.create({data:{actorId:actor,entityType:model,entityId:id||after.id,action,...(before?{before:JSON.parse(JSON.stringify(before))}:{}),...(after?{after:JSON.parse(JSON.stringify(after))}:{})}});
  return after;
 });
}
export async function listVillages(q){
 const where={...(q.governorateId?{governorateId:q.governorateId}:{}),...(q.status?{status:q.status}:{}),...(q.search?{OR:[{nameAr:{contains:q.search,mode:'insensitive'}},{nameEn:{contains:q.search,mode:'insensitive'}},{entries:{some:{kind:'NAME',title:{contains:q.search,mode:'insensitive'}}}}]}:{})};
 const [total,data]=await db.$transaction([db.village.count({where}),db.village.findMany({where,skip:(q.page-1)*q.limit,take:q.limit,orderBy:[{[q.sort]:q.order},{id:'asc'}],include:{governorate:true}})]);
 return {data,pagination:{page:q.page,limit:q.limit,total,totalPages:Math.ceil(total/q.limit)}};
}
