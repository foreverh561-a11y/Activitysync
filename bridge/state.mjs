export function valid(source,app){return ['android','chrome'].includes(source)&&(app===null||(typeof app==='string'&&app.trim().length>0&&app.length<=100&&!/[\u0000-\u001f\u007f]/.test(app)));}
export class State{
 constructor(ttl=75000){this.ttl=ttl;this.items=new Map();this.order=0;}
 update(source,app,now=Date.now()){
  if(!valid(source,app))throw Error('Invalid activity');
  if(app===null){this.items.delete(source);return;}
  const old=this.items.get(source);
  if(old?.app===app&&now-old.seen<this.ttl){old.seen=now;return;}
  this.items.set(source,{source,app,started:now,seen:now,order:++this.order});
 }
 current(now=Date.now()){for(const [k,v] of this.items)if(now-v.seen>=this.ttl)this.items.delete(k);return [...this.items.values()].sort((a,b)=>b.order-a.order)[0]||null;}
}
