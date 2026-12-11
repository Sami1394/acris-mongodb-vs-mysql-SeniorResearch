// RECREATED - storage per tier: uncompressed data size, compressed on-disk size, index size, and on-disk total (MB).
db = db.getSiblingDB('SeniorProject');
const mb = (x) => Math.round(x / 1048576 * 100) / 100;
for (const n of ['master_1pct', 'master_10pct', 'master_50pct', 'master_full']) {
  const s = db.runCommand({ collStats: n });
  print(n, '| docs', s.count, '| data MB', mb(s.size), '| storage on disk MB', mb(s.storageSize),
        '| index MB', mb(s.totalIndexSize), '| on-disk total MB', mb(s.storageSize + s.totalIndexSize));
}
