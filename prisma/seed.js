import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {db} from '../src/db.js';
try{
 for(const [nameAr,nameEn] of [['نابلس','Nablus'],['جنين','Jenin'],['الخليل','Hebron'],['رام الله والبيرة','Ramallah and al-Bireh']])await db.governorate.upsert({where:{nameAr},create:{nameAr,nameEn},update:{nameEn}});
 const email=process.env.ADMIN_EMAIL?.toLowerCase(),password=process.env.ADMIN_PASSWORD;
 if(!email||!password||password.length<10||password.startsWith('replace-'))throw Error('Configure administrator credentials');
 await db.user.upsert({where:{email},create:{email,passwordHash:await bcrypt.hash(password,12),role:'ADMIN'},update:{}});
}finally{await db.$disconnect();}
