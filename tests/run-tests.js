// Run: node tests/run-tests.js  (white-box tests for queue/booking/auth logic)
const fs = require('fs'), vm = require('vm');
const mem = {}; const ctx = { localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => delete mem[k] }, console, Date, location: {} };
vm.createContext(ctx);
['storage', 'auth', 'queue', 'booking', 'ui'].forEach(f => { try { vm.runInContext(fs.readFileSync(__dirname + '/../js/' + f + '.js', 'utf8').replace(/^const (\w+) =/m, 'var $1 ='), ctx); } catch (e) { } });
const run = c => vm.runInContext(c, ctx); let pass = 0, fail = 0;
const t = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); };
run('Store.seed()');
const tomorrow = run("new Date(Date.now()+864e5).toLocaleDateString('en-CA')");
t('login valid', run("Auth.login('doctor1','doc123').ok") === true);
t('login wrong password', run("Auth.login('doctor1','x').ok") === false);
t('login empty', run("Auth.login('','').ok") === false);
t('register short password', run("Auth.register('A','03111111111','123').ok") === false);
t('register bad phone', run("Auth.register('A','0311','123456').ok") === false);
t('register duplicate phone', run("Auth.register('A','03001234567','123456').ok") === false);
t('book free slot', run(`Booking.book(5,2,'${tomorrow}','09:00').ok`) === true);
t('double booking blocked', run(`Booking.book(5,2,'${tomorrow}','09:00').ok`) === false);
t('past date blocked', run("Booking.book(5,2,'2000-01-01','09:00').ok") === false);

