import { test } from 'node:test'
import assert from 'node:assert/strict'
import {parseSeen, filterSeenEpisodes, getInitialEpisodeId, readProgress, saveProgress} from '../src/services/progress.js'
const episodes=[{id:10},{id:20}]
test('corrupt local storage does not crash',()=>{assert.deepEqual(parseSeen('{'),[]);assert.deepEqual(parseSeen('{}'),[])})
test('removed episodes and duplicate ids are ignored',()=>assert.deepEqual(filterSeenEpisodes(episodes,['10',10,99]),[10]))
test('initial episode is valid',()=>{assert.equal(getInitialEpisodeId(episodes,'20'),20);assert.equal(getInitialEpisodeId(episodes,'99'),10);assert.equal(getInitialEpisodeId([],null),null)})
test('progress round trip',()=>{let m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};saveProgress('x',20,[10,20],storage);assert.deepEqual(readProgress('x',episodes,storage),{selected:20,seen:[10,20]})})
