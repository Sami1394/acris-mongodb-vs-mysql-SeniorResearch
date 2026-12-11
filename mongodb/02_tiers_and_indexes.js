// RECREATED - step 2: build the 1%, 10%, 50% tiers from master_full (id MOD 100 / 10 / 2) and index every tier the same way.
db = db.getSiblingDB('SeniorProject');
const tiers = { master_1pct: 100, master_10pct: 10, master_50pct: 2 };
for (const [name, m] of Object.entries(tiers)) {
  db.getCollection(name).drop();
  db.master_full.aggregate([
    { $match: { $expr: { $eq: [ { $mod: ['$id', m] }, 0 ] } } },
    { $out: name }
  ]);
}
for (const n of ['master_1pct', 'master_10pct', 'master_50pct', 'master_full']) {
  const c = db.getCollection(n);
  c.createIndex({ document_id: 1 });
  c.createIndex({ doc_type: 1 });
  c.createIndex({ recorded_borough: 1 });
  c.createIndex({ recorded_date: 1 });
  print(n, c.countDocuments({}));   // expect 10415, 104159, 520798, 1041596
}
