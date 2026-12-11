// RECREATED - run each query and SAVE its result and its explain output to a .json file, then try to open the file in VS Code.
// Files are saved in the folder where mongosh was started (type pwd() to see it). Needs VS Code's "code" command on PATH for auto-open.

// ---- 1. SETUP (paste once per mongosh session) ----
db = db.getSiblingDB('SeniorProject');
const T = 'master_full';          // change to master_1pct / master_10pct / master_50pct for the other tiers
const fs = require('fs'), cp = require('child_process'), path = require('path');
function save(name, data) {
  const file = path.resolve(name);
  const text = (typeof EJSON !== 'undefined') ? EJSON.stringify(data, undefined, 2) : JSON.stringify(data, null, 2);
  fs.writeFileSync(file, text);
  print('Saved: ' + file);
  cp.exec('code "' + file + '"', (err) => { if (err) print('Saved, but VS Code did not open. Open the file manually: ' + file); });
}

// ---- 2. QUERY 1 ----
const q1f = { doc_type: 'DEED', recorded_borough: 1,
              recorded_date: { $gte: ISODate('2026-01-01T00:00:00Z'), $lte: ISODate('2026-06-30T23:59:59.999Z') } };
const q1p = { _id: 0, document_id: 1, document_amount: 1, recorded_date: 1 };
save(`q1_${T}_result.json`,  db.getCollection(T).find(q1f, q1p).toArray());
save(`q1_${T}_explain.json`, db.getCollection(T).find(q1f, q1p).explain('executionStats'));

// ---- 3. QUERY 2 ----
const q2 = [
  { $match: { doc_type: 'DEED', document_amount: { $gt: 0 } } },
  { $project: { recorded_borough: 1, yr: { $year: '$recorded_date' }, document_amount: 1 } },
  { $group: { _id: { recorded_borough: '$recorded_borough', yr: '$yr' }, num_docs: { $sum: 1 }, avg_amount: { $avg: '$document_amount' } } },
  { $project: { _id: 0, recorded_borough: '$_id.recorded_borough', yr: '$_id.yr', num_docs: 1, avg_amount: 1 } } ];
save(`q2_${T}_result.json`,  db.getCollection(T).aggregate(q2).toArray());
save(`q2_${T}_explain.json`, db.getCollection(T).explain('executionStats').aggregate(q2));

// ---- 4. QUERY 3 ----
const q3 = [
  { $match: { doc_type: 'DEED', document_amount: { $gt: 0 } } },
  { $addFields: { yr: { $year: '$recorded_date' } } },
  { $group: { _id: { recorded_borough: '$recorded_borough', yr: '$yr' },
              avg_amt: { $avg: '$document_amount' }, docs: { $push: { document_amount: '$document_amount' } } } },
  { $project: { _id: 0, recorded_borough: '$_id.recorded_borough', yr: '$_id.yr',
                deeds_above_avg: { $size: { $filter: { input: '$docs', as: 'd', cond: { $gt: ['$$d.document_amount', '$avg_amt'] } } } } } } ];
save(`q3_${T}_result.json`,  db.getCollection(T).aggregate(q3).toArray());
save(`q3_${T}_explain.json`, db.getCollection(T).explain('executionStats').aggregate(q3));

// ---- 5. STORAGE (all four tiers in one file) ----
const mb = (x) => Math.round(x / 1048576 * 100) / 100;
save('storage_stats.json', ['master_1pct','master_10pct','master_50pct','master_full'].map((n) => {
  const s = db.runCommand({ collStats: n });
  return { collection: n, docs: s.count, data_mb: mb(s.size), storage_on_disk_mb: mb(s.storageSize),
           index_mb: mb(s.totalIndexSize), on_disk_total_mb: mb(s.storageSize + s.totalIndexSize) };
}));
