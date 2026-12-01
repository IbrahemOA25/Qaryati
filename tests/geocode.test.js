import test from 'node:test';
import assert from 'node:assert/strict';
import {geocode} from '../src/geocode.js';
test('provider failure is controlled',async()=>{await assert.rejects(geocode('test',async()=>{throw Error('network');}),{status:503});});
