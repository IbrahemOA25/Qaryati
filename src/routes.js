import {Router} from 'express';
import {z} from 'zod';
import {db} from './db.js';
import {authenticate,allow} from './auth.js';
import {wrap,HttpError} from './errors.js';
import * as v from './validation.js';
import {mutate,listVillages} from './service.js';
import {geocode} from './geocode.js';
export const router=Router();
const edit=[authenticate,allow('EDITOR','REVIEWER','ADMIN')],review=[authenticate,allow('REVIEWER','ADMIN')],admin=[authenticate,allow('ADMIN')];
router.get('/governorates',wrap(async(req,res)=>res.json(await db.governorate.findMany())));
router.get('/sources',wrap(async(req,res)=>res.json(await db.source.findMany({take:100}))));
router.post('/sources',...edit,wrap(async(req,res)=>res.status(201).json(await mutate('source',req.user.id,'CREATE',null,v.source.parse(req.body)))));
router.get('/villages',wrap(async(req,res)=>res.json(await listVillages(v.listing.parse(req.query)))));
router.get('/villages/:id',wrap(async(req,res)=>res.json(await db.village.findUniqueOrThrow({where:{id:v.id.parse(req.params.id)},include:{governorate:true,entries:{include:{source:true}},populations:{include:{source:true},orderBy:{year:'desc'}},neighbors:true,nearbyTo:true}}))));
router.post('/villages',...edit,wrap(async(req,res)=>res.status(201).json(await mutate('village',req.user.id,'CREATE',null,v.village.parse(req.body)))));
for(const [path,model,schema] of [['villages','village',v.village],['populations','population',v.population],['entries','entry',v.entry]]){
 if(model!=='village'){
 router.get('/villages/:id/' + path, wrap(async (req, res) => {
    const villageId = v.id.parse(req.params.id);

    await db.village.findUniqueOrThrow({
        where: { id: villageId },
        select: { id: true }
    });

    const records = await db[model].findMany({
        where: { villageId },
        include: { source: true }
    });

    res.json(records);
}));.id)},include:{source:true}}))));
 router.post('/villages/:id/'+path,...edit,wrap(async(req,res)=>res.status(201).json(await mutate(model,req.user.id,'CREATE',null,{...schema.parse(req.body),villageId:v.id.parse(req.params.id)}))));
 }
 router.patch('/'+path+'/:id',...edit,wrap(async(req,res)=>res.json(await mutate(model,req.user.id,'UPDATE',v.id.parse(req.params.id),{...schema.partial().parse(req.body),status:'DRAFT'}))));
 router.patch('/'+path+'/:id/status',...review,wrap(async(req,res)=>res.json(await mutate(model,req.user.id,'REVIEW',v.id.parse(req.params.id),{status:v.status.parse(req.body.status)}))));
 router.delete('/'+path+'/:id',...admin,wrap(async(req,res)=>{await mutate(model,req.user.id,'DELETE',v.id.parse(req.params.id));res.status(204).end();}));
}
router.post('/villages/:id/neighbors/:neighborId',...edit,wrap(async(req,res)=>{const fromId=v.id.parse(req.params.id),toId=v.id.parse(req.params.neighborId);if(fromId===toId)throw new HttpError(400,'VALIDATION_ERROR','Self relationship');const item=await db.$transaction(async tx=>{const n=await tx.neighbor.create({data:{fromId,toId}});await tx.auditLog.create({data:{actorId:req.user.id,entityType:'neighbor',entityId:fromId,action:'CREATE',after:n}});return n;});res.status(201).json(item);}));
router.patch('/users/:id/role',...admin,wrap(async(req,res)=>{const id=v.id.parse(req.params.id),role=z.enum(['READER','EDITOR','REVIEWER','ADMIN']).parse(req.body.role);if(id===req.user.id)throw new HttpError(400,'VALIDATION_ERROR','Cannot change own role');const user=await db.$transaction(async tx=>{const before=await tx.user.findUniqueOrThrow({where:{id},select:{role:true}});const after=await tx.user.update({where:{id},data:{role},select:{id:true,role:true}});await tx.auditLog.create({data:{actorId:req.user.id,entityType:'user',entityId:id,action:'ROLE',before,after}});return after;});res.json(user);}));
router.get('/audit',...review,wrap(async(req,res)=>res.json(await db.auditLog.findMany({take:100,orderBy:{timestamp:'desc'}}))));
router.get('/geocode/search',wrap(async(req,res)=>res.json(await geocode(z.string().trim().min(2).max(200).parse(req.query.q)))));
router.get('/reports/population-summary',wrap(async(req,res)=>res.json(await db.$queryRaw`SELECT v.id,v."nameAr",p.year,p.value FROM "Village" v JOIN LATERAL (SELECT year,value FROM "Population" WHERE "villageId"=v.id AND status='VERIFIED' ORDER BY year DESC,id LIMIT 1) p ON true ORDER BY p.value DESC LIMIT 100`)));
