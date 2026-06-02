const fs=require('fs');
const path='frontend/src/App.jsx';
const s=fs.readFileSync(path,'utf8').split('\n');
let bal=0;
for(let i=0;i<s.length;i++){
  for(const c of s[i]){
    if(c==='{') bal++;
    else if(c==='}') bal--;
  }
  if(bal<0){
    console.log('first_negative_line', i+1);
    const start=Math.max(0,i-5);
    const end=Math.min(s.length,i+5);
    for(let j=start;j<end;j++) console.log(`${j+1}: ${s[j]}`);
    process.exit(0);
  }
}
console.log('final_balance', bal);
