import {ZodError} from 'zod';
export class HttpError extends Error {constructor(status,code,message){super(message);this.status=status;this.code=code;}}
export const wrap=fn=>(req,res,next)=>Promise.resolve().then(()=>fn(req,res,next)).catch(next);
export function errors(err,req,res,next){
 let status=500,code='INTERNAL_ERROR',message='Unexpected error',details;
 if(err instanceof ZodError){status=400;code='VALIDATION_ERROR';message='Invalid request';details=err.issues;}
 else if(err instanceof HttpError){({status,code,message}=err);}
 else if(err.code==='P2025'){status=404;code='NOT_FOUND';message='Record not found';}
 else if(['P2002','P2003'].includes(err.code)){status=409;code='CONFLICT';message='Duplicate or invalid relationship';}
 else if(err.type==='entity.parse.failed'){status=400;code='INVALID_JSON';message='Invalid JSON';}
 else if(err.type==='entity.too.large'){status=413;code='TOO_LARGE';message='Request too large';}
 if(status===500)console.error(JSON.stringify({requestId:req.id,error:err.name}));
 res.status(status).json({error:{code,message,details,requestId:req.id}});
}
