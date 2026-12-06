const fs=require('fs'),mysql=require('mysql2/promise'),rl=require('node:readline/promises');
async function main(){
 const file='database/db.json', raw=fs.readFileSync(file,'utf8'),db=JSON.parse(raw);
 const conn=await mysql.createConnection({host:'127.0.0.1',port:3306,user:process.env.DB_USER||'root',password:process.env.DB_PASSWORD||'',database:'football_boots_db'});
 const where="status='DELIVERED' AND paymentMethod='COD' AND paymentStatus='PENDING'";
 const local=db.orders.filter(o=>o.status==='DELIVERED'&&o.paymentMethod==='COD'&&o.paymentStatus==='PENDING');
 const get=async(lock='')=>(await conn.query('SELECT id,totalAmount,createdAt,paymentStatus FROM orders WHERE '+where+' ORDER BY id'+lock))[0];
 let changed=false,committing=false;
 try{
 const sql=await get(), rows=[...local,...sql];
 console.table(rows.map(o=>({id:o.id,ngay:o.createdAt,tien:Number(o.totalAmount)})));
 if(rows.length!==3||new Set(rows.map(o=>o.id)).size!==3||rows.reduce((s,o)=>s+Number(o.totalAmount),0)!==18900000)throw Error('Không khớp 3 đơn 18.900.000đ. Chưa sửa.');
 const input=rl.createInterface({input:process.stdin,output:process.stdout});
 let ans;try{ans=await input.question('Chỉ dùng cho 3 đơn thử nghiệm. Nhập DEMO để mô phỏng thu COD, Enter để hủy: ')}finally{input.close()}
 if(ans.trim()!=='DEMO')return;
 await conn.beginTransaction();
 if(JSON.stringify(await get(' FOR UPDATE'))!==JSON.stringify(sql)||fs.readFileSync(file,'utf8')!==raw)throw Error('Dữ liệu đã thay đổi.');
 const backup='backup-cod-'+Date.now();fs.mkdirSync(backup);
 fs.writeFileSync(backup+'/db.json',raw);fs.writeFileSync(backup+'/mysql-before.json',JSON.stringify(sql,null,2));console.log('Sao lưu:',backup);
 for(const o of sql){
 const [r]=await conn.execute("UPDATE orders SET paymentStatus='PAID' WHERE id=? AND "+where,[o.id]);if(r.affectedRows!==1)throw Error('Sai số dòng');
 }
 if(local.length){for(const o of local)o.paymentStatus='PAID';
 fs.writeFileSync(backup+'/new.tmp',JSON.stringify(db,null,2));fs.renameSync(backup+'/new.tmp',file);changed=true}
 committing=true;await conn.commit();console.log('Đã cập nhật 3 đơn demo. Không thay đổi tồn kho.');
 }catch(e){await conn.rollback().catch(()=>{});if(changed&&!committing)fs.writeFileSync(file,raw);if(committing)console.error('Kiểm tra lại MySQL và bản sao lưu vì chưa xác nhận được commit.');throw e}
 finally{await conn.end()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
