// RECREATED - benchmark: Q1-Q3, 5 runs per tier, results stored in SeniorProject.benchmark_log (run 1 = cold, excluded in the summary).
db = db.getSiblingDB('SeniorProject');
const tiers = ['master_1pct', 'master_10pct', 'master_50pct', 'master_full'];
const q1 = { filter: { doc_type: 'DEED', recorded_borough: 1,
                       recorded_date: { $gte: ISODate('2026-01-01T00:00:00Z'), $lte: ISODate('2026-06-30T23:59:59.999Z') } },
             proj:   { _id: 0, document_id: 1, document_amount: 1, recorded_date: 1 } };
const q2 = [
  { $match: { doc_type: 'DEED', document_amount: { $gt: 0 } } },
  { $project: { recorded_borough: 1, yr: { $year: '$recorded_date' }, document_amount: 1 } },
  { $group: { _id: { recorded_borough: '$recorded_borough', yr: '$yr' }, num_docs: { $sum: 1 }, avg_amount: { $avg: '$document_amount' } } },
  { $project: { _id: 0, recorded_borough: '$_id.recorded_borough', yr: '$_id.yr', num_docs: 1, avg_amount: 1 } } ];
const q3 = [
  { $match: { doc_type: 'DEED', document_amount: { $gt: 0 } } },
  { $addFields: { yr: { $year: '$recorded_date' } } },
  { $group: { _id: { recorded_borough: '$recorded_borough', yr: '$yr' },
              avg_amt: { $avg: '$document_amount' }, docs: { $push: { document_amount: '$document_amount' } } } },
  { $project: { _id: 0, recorded_borough: '$_id.recorded_borough', yr: '$_id.yr',
                deeds_above_avg: { $size: { $filter: { input: '$docs', as: 'd', cond: { $gt: ['$$d.document_amount', '$avg_amt'] } } } } } } ];

function measure(coll, label) {
  if (label === 'Q1') {
    const s = coll.find(q1.filter, q1.proj).explain('executionStats').executionStats;
    return { ms: s.executionTimeMillis, docs: s.totalDocsExamined, keys: s.totalKeysExamined, ret: s.nReturned };
  }
  const ex = coll.explain('executionStats').aggregate(label === 'Q2' ? q2 : q3);
  if (ex.stages) {
    const c = ex.stages[0].$cursor.executionStats;
    return { ms: c.executionTimeMillis, docs: c.totalDocsExamined, keys: c.totalKeysExamined,
             ret: Number(ex.stages[ex.stages.length - 1].nReturned) };
  }
  const s = ex.executionStats;                       // fallback if the plan has no $cursor stage
  return { ms: s.executionTimeMillis, docs: s.totalDocsExamined, keys: s.totalKeysExamined, ret: s.nReturned };
}

db.benchmark_log.drop();
for (const t of tiers) {
  for (const label of ['Q1', 'Q2', 'Q3']) {
    for (let run = 1; run <= 5; run++) {
      const m = measure(db.getCollection(t), label);
      db.benchmark_log.insertOne({ tier: t, query: label, run_no: run, ms: m.ms,
                                   docs_examined: m.docs, keys_examined: m.keys, returned: m.ret });
      print(t, label, 'run', run, m.ms + ' ms', 'examined', m.docs, 'returned', m.ret);
    }
  }
}

// Summary used in the paper: mean and sample SD of runs 2-5
db.benchmark_log.aggregate([
  { $match: { run_no: { $gt: 1 } } },
  { $group: { _id: { query: '$query', tier: '$tier' }, avg_ms: { $avg: '$ms' }, sd_ms: { $stdDevSamp: '$ms' },
              docs_examined: { $avg: '$docs_examined' }, returned: { $max: '$returned' } } },
  { $project: { _id: 0, query: '$_id.query', tier: '$_id.tier', avg_ms: { $round: ['$avg_ms', 1] },
                sd_ms: { $round: ['$sd_ms', 1] }, docs_examined: { $round: ['$docs_examined', 0] }, returned: 1 } },
  { $sort: { query: 1, docs_examined: 1 } }
]).forEach(printjson);
