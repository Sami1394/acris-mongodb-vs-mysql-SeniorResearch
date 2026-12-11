// RECREATED REFERENCE - step 1: turn the raw Compass import (all strings) into the typed collection master_full.
// The raw collection was dropped after conversion, so this only runs if the raw CSV is re-imported into SeniorProject.SeniorResearch
// with every field imported as a string. Run  db.SeniorResearch.findOne()  first and fix the field names in the F object to match.
db = db.getSiblingDB('SeniorProject');
const F = {                       // <-- edit to match your raw field names
  docId:    '$DOCUMENT ID',
  borough:  '$RECORDED BOROUGH',
  docType:  { $getField: { field: ' TYPE',   input: '$DOC' } },
  docAmt:   { $getField: { field: ' AMOUNT', input: '$DOC' } },
  docDate:  { $getField: { field: ' DATE',   input: '$DOC' } },
  recDate:  '$RECORDED DATETIME'
};
// dates arrive as m/d/yyyy (no leading zeros, sometimes followed by a time); split instead of $dateFromString
const toDate = (f) => ({ $let: {
  vars: { p: { $split: [ { $arrayElemAt: [ { $split: [ { $toString: f }, ' ' ] }, 0 ] }, '/' ] } },
  in: { $dateFromParts: { year:  { $toInt: { $arrayElemAt: ['$$p', 2] } },
                          month: { $toInt: { $arrayElemAt: ['$$p', 0] } },
                          day:   { $toInt: { $arrayElemAt: ['$$p', 1] } } } } } });
db.master_full.drop();
db.SeniorResearch.aggregate([
  { $setWindowFields: { sortBy: { _id: 1 }, output: { id: { $documentNumber: {} } } } },
  { $project: { _id: 0, id: 1,
      document_id: F.docId,
      recorded_borough: { $convert: { input: F.borough, to: 'int', onError: null, onNull: null } },
      doc_type: F.docType,
      document_date: toDate(F.docDate),
      document_amount: { $convert: { input: F.docAmt, to: 'double', onError: 0, onNull: 0 } },
      recorded_date: toDate(F.recDate) } },
  { $out: 'master_full' }
], { allowDiskUse: true });
print('master_full rows:', db.master_full.countDocuments({}));   // expect 1041596
