// Chay tai C:\DATN. Chi doc database/db.json; khong in thong tin tai khoan.
const fs=require('node:fs'), {performance}=require('node:perf_hooks');
const db=JSON.parse(fs.readFileSync('database/db.json','utf8').replace(/^\uFEFF/,''));
if(process.argv[2]==='tai-khoan'){
 if(!Array.isArray(db.users))throw Error('Khong thay mang users');
 const rows={};for(const u of db.users){const x=String(u.password??'');
 const m=/^\$(2[aby])\$(\d{2})\$[./A-Za-z0-9]{53}$/.exec(x);
 const k=m?m[1]+' / '+m[2]+' / '+x.length:(x?'khac dinh dang':'trong');
 rows[k]=(rows[k]||0)+1;} console.log('Nguon: database/db.json | Tong tai khoan:',db.users.length);console.table(Object.entries(rows).map(([dinh_dang_cost_do_dai,so_luong])=>({dinh_dang_cost_do_dai,so_luong})));
}else if(process.argv[2]==='tim-kiem'){
 const ps=db.products;if(!Array.isArray(ps))throw Error('Khong thay mang products');
 const qs=['Nike','NIKE','NK-VP16-PRO-TF','nhân tạo','nhan tao','đế','de','zzzz-000'];
 const a=s=>s.toLowerCase().trim(), b=s=>a(s).normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d');
 function bench(f){let hit=0;const start=performance.now();for(let k=0;k<250;k++)for(const q of qs){const v=f(q);for(const p of ps)if([p.name,p.description,p.sku].some(x=>f(x||'').includes(v)))hit++}return [(performance.now()-start)/2000,hit]}
 bench(a);bench(b);let A=[],B=[];for(let i=0;i<5;i++){if(i%2){B.push(bench(b));A.push(bench(a))}else{A.push(bench(a));B.push(bench(b))}}
 const med=arr=>arr.map(x=>x[0]).sort((m,n)=>m-n)[2].toFixed(4);
 console.log('Node:',process.version,'| San pham:',ps.length,'| 2000 luot tim / phep do');
 console.table(A.map((v,i)=>({lan:i+1,hien_tai_ms:v[0].toFixed(4),bo_dau_ms:B[i][0].toFixed(4)})));
 console.log('Trung vi (ms/luot tim):',med(A),'|',med(B));
}else{console.log('node Kiem_tra_Chuong_4.cjs tai-khoan\nnode Kiem_tra_Chuong_4.cjs tim-kiem');}
