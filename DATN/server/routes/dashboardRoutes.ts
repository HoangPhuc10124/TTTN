import { Router } from 'express';
import { initDBStore } from '../services/dbStore';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

import { listDemoOrders } from './orderRoutes';

router.get('/stats', authenticateToken, requireAdmin, async (req,res,next) => {
 try {
  const db = initDBStore();
  const orders:any[] = [...db.orders.map(o=>({...o,items:db.orderItems.filter(i=>i.orderId===o.id)})), ...await listDemoOrders()];
  orders.sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
  const statuses = ['DELIVERED','PROCESSING','PENDING','CANCELLED','SHIPPED'];
  const counts = statuses.map(k=>orders.filter(o=>o.status===k).length);
  const monthly = Array.from({length:12},(_,i)=>({time:'Tháng '+(i+1),revenue:0,orders:0}));
  const weekly = Array.from({length:7},(_,i)=>({time:i===6?'Chủ Nhật':'Thứ '+(i+2),revenue:0,orders:0}));
  const vn = (t:number)=>new Date(t+7*3600000);
  const now=vn(Date.now());
  const monday=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-(now.getUTCDay()+6)%7);
  const sold=new Map<string,number>();
  const brands=new Map<string,number>();
  let revenue=0,paidCount=0,deliveredValue=0,pendingCollection=0;
  const itemValues=new Map<string,number>();
  for(const o of orders){
    if(o.status!=='DELIVERED') continue;
    const amount=Number(o.totalAmount)||0;
    deliveredValue+=amount;
    if(o.paymentStatus==='PENDING') pendingCollection++;
    if(o.paymentStatus==='PAID'){
    paidCount++;
    revenue+=amount;
    const t=vn(Date.parse(o.createdAt));
    const day=Math.floor((t.getTime()-monday)/86400000);
    for(const bucket of [weekly[day],t.getUTCFullYear()===now.getUTCFullYear()?monthly[t.getUTCMonth()]:null]){
      if(bucket){bucket.orders++;bucket.revenue+=amount;}
    }
    }
    for(const i of o.items){
      itemValues.set(i.productId,(itemValues.get(i.productId)||0)+Number(i.quantity||0)*Number(i.price||0));
      const q=Number(i.quantity)||0;
      sold.set(i.productId,(sold.get(i.productId)||0)+q);
      const p=db.products.find(x=>x.id===i.productId);
      const name=db.brands.find(x=>x.id===p?.brandId)?.name||'Khác';
      brands.set(name,(brands.get(name)||0)+q*Number(i.price||0));
    }
  }
  const sum=[...brands.values()].reduce((a,b)=>a+b,0);
  const brandShares=[...brands].map(([name,v])=>({name,value:sum?Math.round(1000*v/sum)/10:0}));
  const topProducts=db.products.map(p=>({...p,itemValue:itemValues.get(p.id)||0,sold:sold.get(p.id)||0})).filter(p=>p.sold>0).sort((a,b)=>b.sold-a.sold).slice(0,5);
  return res.json({success:true,stats:{totalProducts:db.products.length,totalBrands:db.brands.length,totalCategories:db.categories.length,
    totalCustomers:db.users.filter(u=>u.role==='CUSTOMER').length,totalOrders:orders.length,revenue,
    paidCount,deliveredValue,pendingCollection,deliveredOrders:counts[0],processingOrders:counts[1],pendingOrders:counts[2],counts},
    recentOrders:orders.slice(0,5),topProducts,brandShares,revenueByMonth:monthly,weekly,
    newestCustomers:db.users.filter(u=>u.role==='CUSTOMER').slice(-5).reverse().map(({id,name}:any)=>({id,name}))});
 } catch(err){return next(err);}
});
export default router;
