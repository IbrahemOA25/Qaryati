import {z} from 'zod';
export const id=z.string().uuid();
export const status=z.enum(['DRAFT','VERIFIED','DISPUTED']);
export const village=z.object({nameAr:z.string().trim().min(2).max(200),nameEn:z.string().max(200).optional(),nameOrigin:z.string().optional(),overview:z.string().optional(),latitude:z.number().min(-90).max(90).optional(),longitude:z.number().min(-180).max(180).optional(),locationDescription:z.string().optional(),elevationM:z.number().optional(),areaKm2:z.number().positive().optional(),localCouncil:z.string().optional(),governorateId:id}).strict();
export const population=z.object({year:z.number().int().min(1800).max(new Date().getFullYear()),value:z.number().int().min(0).max(2147483647),sourceId:id,notes:z.string().optional()}).strict();
export const entry=z.object({kind:z.enum(['NAME','EVENT','LANDMARK','HERITAGE','ECONOMY','FACILITY']),title:z.string().min(1).max(200),description:z.string().optional(),category:z.string().optional(),language:z.string().optional(),eventDate:z.coerce.date().optional(),latitude:z.number().min(-90).max(90).optional(),longitude:z.number().min(-180).max(180).optional(),sourceId:id.optional()}).strict();
export const source=z.object({title:z.string().min(2),url:z.string().url().optional(),notes:z.string().optional()}).strict();
export const credentials=z.object({email:z.string().email().max(254),password:z.string().min(10).refine(s=>Buffer.byteLength(s)<=72)}).strict();
export const listing=z.object({page:z.coerce.number().int().min(1).max(10000).default(1),limit:z.coerce.number().int().min(1).max(100).default(20),search:z.string().max(200).optional(),governorateId:id.optional(),status:status.optional(),sort:z.enum(['nameAr','nameEn','createdAt']).default('nameAr'),order:z.enum(['asc','desc']).default('asc')});
