import {Router} from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import {db} from './db.js';
import {credentials} from './validation.js';
import {wrap,HttpError} from './errors.js';
export const auth=Router();
export const authenticate=wrap(async(req,res,next)=>{
 let payload;try{payload=jwt.verify((req.headers.authorization||'').replace(/^Bearer /,''),process.env.JWT_SECRET,{algorithms:['HS256']});}catch{throw new HttpError(401,'UNAUTHORIZED','Invalid or missing token');}
 req.user=await db.user.findUnique({where:{id:payload.sub},select:{id:true,role:true}});
 if(!req.user)throw new HttpError(401,'UNAUTHORIZED','Unknown user');next();
});
export const allow=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():next(new HttpError(403,'FORBIDDEN','Insufficient permissions'));
auth.post('/register',wrap(async(req,res)=>{const c=credentials.parse(req.body);res.status(201).json(await db.user.create({data:{email:c.email.toLowerCase(),passwordHash:await bcrypt.hash(c.password,12)},select:{id:true,email:true,role:true}}));}));
auth.post('/login',wrap(async(req,res)=>{const c=credentials.parse(req.body);const u=await db.user.findUnique({where:{email:c.email.toLowerCase()}});if(!u||!await bcrypt.compare(c.password,u.passwordHash))throw new HttpError(401,'UNAUTHORIZED','Invalid credentials');res.json({accessToken:jwt.sign({},process.env.JWT_SECRET,{subject:u.id,algorithm:'HS256',expiresIn:'1h'}),expiresIn:3600});}));
