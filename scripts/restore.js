const fs = require('fs');
const path = require('path');

function restoreBackup() {
  const rootDir = process.cwd();
  const backupsRoot = path.join(rootDir, 'backups');

  if (!fs.existsSync(backupsRoot)) {
    console.error('❌ No backups directory found at "backups/". Run "npm run backup" first.');
    process.exit(1);
  }

  const snapshots = fs.readdirSync(backupsRoot)
    .filter(f => f.startsWith('snapshot_') && fs.statSync(path.join(backupsRoot, f)).isDirectory())
    .sort()
    .reverse();

  if (snapshots.length === 0) {
    console.error('❌ No snapshot folders found in "backups/".');
    process.exit(1);
  }

  // Pick the latest snapshot by default or via argument
  const targetSnapshot = process.argv[2] || snapshots[0];
  const targetDir = path.join(backupsRoot, targetSnapshot);

  if (!fs.existsSync(targetDir)) {
    console.error(`❌ Specified snapshot not found: ${targetSnapshot}`);
    console.log('Available snapshots:\n' + snapshots.map(s => ` - ${s}`).join('\n'));
    process.exit(1);
  }

  console.log(`🔄 Restoring from snapshot: ${targetSnapshot}`);

  const backupCrmStore = path.join(targetDir, 'crm_store.json');
  const targetCrmStore = path.join(rootDir, 'data', 'crm_store.json');

  if (fs.existsSync(backupCrmStore)) {
    fs.mkdirSync(path.join(rootDir, 'data'), { recursive: true });
    // Keep a quick emergency pre-restore copy
    if (fs.existsSync(targetCrmStore)) {
      const emergencyFile = path.join(rootDir, 'data', `crm_store.pre_restore_${Date.now()}.bak`);
      fs.copyFileSync(targetCrmStore, emergencyFile);
      console.log(`ℹ️ Saved emergency copy of current data to ${path.basename(emergencyFile)}`);
    }
    fs.copyFileSync(backupCrmStore, targetCrmStore);
    console.log(`✅ Restored: data/crm_store.json`);
  }

  const backupSqlite = path.join(targetDir, 'dev.db');
  const targetSqlite = path.join(rootDir, 'backend', 'prisma', 'dev.db');

  if (fs.existsSync(backupSqlite)) {
    fs.mkdirSync(path.dirname(targetSqlite), { recursive: true });
    fs.copyFileSync(backupSqlite, targetSqlite);
    console.log(`✅ Restored: backend/prisma/dev.db`);
  }

  console.log(`\n🎉 Restoration completed successfully from ${targetSnapshot}!`);
  console.log(`Restart your Next.js server to load the restored data.\n`);
}

restoreBackup();
