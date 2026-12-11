// RECREATED - Queries 1-3 on the full tier. Change 'master_full' to master_1pct / master_10pct / master_50pct for the other tiers.
db = db.getSiblingDB('SeniorProject');

// Query 1: selective filtered projection
db.master_full.find(
  { doc_type: 'DEED', recorded_borough: 1,
    recorded_date: { $gte: ISODate('2026-01-01T00:00:00Z'), $lte: ISODate('2026-06-30T23:59:59.999Z') } },
  { _id: 0, document_id: 1, document_amount: 1, recorded_date: 1 }
).explain('executionStats');

// Query 2: grouped aggregation
db.master_full.aggregate([
  { $match: { doc_type: 'DEED', document_amount: { $gt: 0 } } },
  { $project: { recorded_borough: 1, yr: { $year: '$recorded_date' }, document_amount: 1 } },
  { $group: { _id: { recorded_borough: '$recorded_borough', yr: '$yr' }, num_docs: { $sum: 1 }, avg_amount: { $avg: '$document_amount' } } },
  { $project: { _id: 0, recorded_borough: '$_id.recorded_borough', yr: '$_id.yr', num_docs: 1, avg_amount: 1 } }
]);

// Query 3: deeds above their borough-year average
db.master_full.aggregate([
  { $match: { doc_type: 'DEED', document_amount: { $gt: 0 } } },
  { $addFields: { yr: { $year: '$recorded_date' } } },
  { $group: { _id: { recorded_borough: '$recorded_borough', yr: '$yr' },
              avg_amt: { $avg: '$document_amount' },
              docs: { $push: { document_amount: '$document_amount' } } } },
  { $project: { _id: 0, recorded_borough: '$_id.recorded_borough', yr: '$_id.yr',
                deeds_above_avg: { $size: { $filter: { input: '$docs', as: 'd', cond: { $gt: ['$$d.document_amount', '$avg_amt'] } } } } } }
]);
