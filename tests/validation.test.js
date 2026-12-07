import test from 'node:test';
import assert from 'node:assert/strict';
import {village,population,listing,credentials} from '../src/validation.js';
const id='00000000-0000-4000-8000-000000000001';
test('reject invalid coordinates',()=>assert.equal(village.safeParse({nameAr:'test',governorateId:id,latitude:91}).success,false));
test('reject negative population',()=>assert.equal(population.safeParse({year:2020,value:-1,sourceId:id}).success,false));
test('accept historical population',()=>assert.equal(population.safeParse({year:2020,value:0,sourceId:id}).success,true));
test('limit pagination',()=>assert.equal(listing.safeParse({limit:101}).success,false));
test('prevent role injection',()=>assert.equal(credentials.safeParse({email:'a@example.org',password:'password123',role:'ADMIN'}).success,false));
