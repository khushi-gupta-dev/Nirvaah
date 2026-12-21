/**
 * NIRVAAH Frontend - IndexedDB Service
 * Stores offline complaints for background sync when connectivity returns
 */

const DB_NAME = 'nirvaah-db';
const DB_VERSION = 1;
const STORE_NAME = 'pending-complaints';
let activeSync = null;

// ============================================================
// OPEN DATABASE
// ============================================================
const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true
        });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

// ============================================================
// ADD A PENDING COMPLAINT
// ============================================================
const queueComplaint = async (complaintData, token = null) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const record = {
      ...complaintData,
      token, // inject token directly for backend request
      timestamp: Date.now(),
      synced: false
    };
    const req = store.add(record);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
};

// ============================================================
// GET ALL PENDING COMPLAINTS
// ============================================================
const getPendingComplaints = async () => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result.filter(r => !r.synced));
    req.onerror = () => reject(req.error);
  });
};

// ============================================================
// MARK A COMPLAINT AS SYNCED (remove from queue)
// ============================================================
const removePendingComplaint = async (id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
};

// Claim an item atomically so a foreground reconnect and service-worker
// Background Sync cannot upload the same complaint at the same time.
const claimPendingComplaint = async (id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    let claimed = false;
    const req = store.get(id);
    req.onsuccess = () => {
      const item = req.result;
      const leaseExpired = !item?.syncingAt || Date.now() - item.syncingAt > 120000;
      if (item && !item.synced && (!item.syncing || leaseExpired)) {
        item.syncing = true;
        item.syncingAt = Date.now();
        store.put(item);
        claimed = true;
      }
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => resolve(claimed);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Could not claim queued complaint'));
  });
};

const releasePendingComplaint = async (id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(id);
    req.onsuccess = () => {
      if (req.result) {
        req.result.syncing = false;
        delete req.result.syncingAt;
        store.put(req.result);
      }
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Could not release queued complaint'));
  });
};

// ============================================================
// COUNT PENDING COMPLAINTS (for offline banner)
// ============================================================
const countPending = async () => {
  const items = await getPendingComplaints();
  return items.length;
};

// ============================================================
// SYNC PENDING COMPLAINTS (upload when back online)
// ============================================================
const runPendingSync = async (tokenOverride = null) => {
  if (typeof navigator !== 'undefined' && 'onLine' in navigator && !navigator.onLine) {
    return { synced: 0, failed: 0, errors: [] };
  }

  const pending = await getPendingComplaints();
  let synced = 0;
  let failed = 0;
  const errors = [];

  for (const item of pending) {
    if (!(await claimPendingComplaint(item.id))) continue;
    try {
      const token = tokenOverride || item.token;
      if (!token) throw new Error('Sign in to upload this queued report.');
      const formData = new FormData();
      formData.append('title', item.title);
      formData.append('description', item.description);
      formData.append('category', item.category);
      formData.append('lat', item.lat);
      formData.append('lng', item.lng);
      formData.append('address', item.address || '');
      formData.append('priority', item.priority || 'medium');

      if (item.images && item.images.length > 0) {
        item.images.forEach(file => formData.append('images', file));
      }

      const headers = { Authorization: `Bearer ${token}` };

      const response = await fetch('/api/complaints', {
        method: 'POST',
        headers,
        body: formData
      });

      if (response.ok) {
        await removePendingComplaint(item.id);
        synced++;
      } else {
        let detail = await response.text();
        try { detail = JSON.parse(detail).message || detail; } catch (_) { /* Keep response text. */ }
        errors.push({ id: item.id, status: response.status, message: detail || `Upload failed (${response.status}).` });
        console.error('Failed to sync complaint', item.id, response.status, detail);
        failed++;
        await releasePendingComplaint(item.id);
      }
    } catch (e) {
      console.error('Network/sync error for complaint', item.id, e);
      failed++;
      errors.push({ id: item.id, message: e.message || 'Upload failed.' });
      await releasePendingComplaint(item.id);
    }
  }

  return { synced, failed, errors };
};

const syncPendingComplaints = (tokenOverride = null) => {
  if (activeSync) return activeSync;
  activeSync = runPendingSync(tokenOverride).finally(() => { activeSync = null; });
  return activeSync;
};

const root = typeof globalThis !== 'undefined' ? globalThis : self;
root.NirvaahDB = {
  queueComplaint,
  getPendingComplaints,
  removePendingComplaint,
  countPending,
  syncPendingComplaints
};
