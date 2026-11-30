const fs = require('fs');
const path = require('path');

function createBackup() {
  const rootDir = process.cwd();
  const dataDir = path.join(rootDir, 'data');
  const sourceFile = path.join(dataDir, 'crm_store.json');
  const sqliteFile = path.join(rootDir, 'backend', 'prisma', 'dev.db');

  if (!fs.existsSync(sourceFile) && !fs.existsSync(sqliteFile)) {
    console.error('❌ No database file found to backup (checked data/crm_store.json and backend/prisma/dev.db)');
    process.exit(1);
  }

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  const backupDir = path.join(rootDir, 'backups', `snapshot_${timestamp}`);

  fs.mkdirSync(backupDir, { recursive: true });

  let backedUpCount = 0;

  if (fs.existsSync(sourceFile)) {
    const dest = path.join(backupDir, 'crm_store.json');
    fs.copyFileSync(sourceFile, dest);
    const sizeKb = (fs.statSync(dest).size / 1024).toFixed(1);
    console.log(`✅ Backed up crm_store.json (${sizeKb} KB) -> backups/snapshot_${timestamp}/crm_store.json`);
    backedUpCount++;
  }

  if (fs.existsSync(sqliteFile)) {
    const dest = path.join(backupDir, 'dev.db');
    fs.copyFileSync(sqliteFile, dest);
    const sizeKb = (fs.statSync(dest).size / 1024).toFixed(1);
    console.log(`✅ Backed up dev.db (${sizeKb} KB) -> backups/snapshot_${timestamp}/dev.db`);
    backedUpCount++;
  }

  // Create a manifest file with metadata
  const manifest = {
    timestamp: now.toISOString(),
    createdDate: now.toLocaleString(),
    files: fs.readdirSync(backupDir)
  };
  fs.writeFileSync(path.join(backupDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf-8');

  console.log(`\n🎉 Backup complete! ${backedUpCount} file(s) safely saved in:`);
  console.log(`   ${backupDir}\n`);
}

createBackup();
