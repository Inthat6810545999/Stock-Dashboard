import {execFileSync} from 'node:child_process';

const snapshots=new Set([
 'data/must-watch-us.json',
 'data/must-watch-th.json',
 'data/alpha-earnings-us.json',
 'data/alpha-earnings-th.json',
 'data/market-universe-th.json',
]);

export function shouldSkipSnapshotBuild(paths){
 return paths.length>0&&paths.every(path=>snapshots.has(path));
}

if(process.argv[1]===new URL(import.meta.url).pathname){
 try{
  const files=execFileSync('git',['diff','--name-only','HEAD^','HEAD'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
  const skip=shouldSkipSnapshotBuild(files);
  console.log(skip?'Skipping build: snapshot files only.':'Building: application files changed.');
  process.exitCode=skip?0:1;
 }catch(error){
  console.error('Building: commit diff unavailable.',error);
  process.exitCode=1;
 }
}
