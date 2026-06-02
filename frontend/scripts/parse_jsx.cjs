const fs = require('fs');
const parser = require('@babel/parser');
const path = 'c:\\Users\\PC\\OneDrive\\Desktop\\OppoMatch_opiIA\\frontend\\src\\App.jsx';
const code = fs.readFileSync(path,'utf8');
try {
  parser.parse(code, { sourceType: 'module', plugins: ['jsx', 'classProperties', 'optionalChaining', 'nullishCoalescingOperator'] });
  console.log('parse_ok');
} catch (e) {
  console.error('parse_error');
  console.error(e.message);
  if (e.loc) console.error('loc', e.loc);
  process.exit(1);
}
