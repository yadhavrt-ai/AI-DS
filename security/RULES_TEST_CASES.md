# Firestore Rules Playground Test Cases (`symposium-e8eba`)

Open **Firebase Console -> Firestore Database -> Rules -> Rules Playground** and test each case below.

---

## 1. Create Registration — Should ALLOW
- **Simulation type:** `create`
- **Location:** `/registrations/student123_ai-novative`
- **Authenticated:** `true`
  - **UID:** `student123`
  - **Custom token payload:** `{ "email": "asha@college.edu", "email_verified": true }`
- **Document data (JSON):**
```json
{
  "uid": "student123",
  "name": "Asha K",
  "email": "asha@college.edu",
  "phone": "9876543210",
  "college": "PSG College of Technology",
  "department": "AI & DS",
  "year": "3rd Year",
  "event": "ai-novative",
  "participationType": "Team",
  "teamName": "Neural Sparks",
  "members": [
    { "name": "Asha K", "phone": "9876543210", "department": "AI & DS", "year": "3rd Year" },
    { "name": "Bala R", "phone": "9876543211", "department": "CSE", "year": "3rd Year" },
    { "name": "Charan M", "phone": "9876543212", "department": "IT", "year": "2nd Year" }
  ],
  "createdAt": { "__type__": "timestamp", "value": "request.time" }
}
```
*(In Rules Playground UI, set `createdAt` to **Server timestamp (`request.time`)**.)*

---

## 2. Create Without Login — Should DENY
- **Simulation type:** `create`
- **Location:** `/registrations/anon_clip-wars`
- **Authenticated:** `false`
- **Expected:** **Denied**

---

## 3. Create With Unverified Email — Should DENY
- **Simulation type:** `create`
- **Location:** `/registrations/student123_clip-wars`
- **Authenticated:** `true` (`uid: "student123"`, `email_verified: false`)
- **Expected:** **Denied**

---

## 4. Spoof Another User's UID or Wrong Doc ID — Should DENY
- **Simulation type:** `create`
- **Location:** `/registrations/otherUser_clip-wars`
- **Authenticated:** `true` (`uid: "student123"`, `email_verified: true`)
- **Body `uid`:** `"student123"` (mismatch with doc ID) OR `"otherUser"` (mismatch with `request.auth.uid`)
- **Expected:** **Denied**

---

## 5. Wrong Team Size (`ai-novative` with 2 members instead of 3) — Should DENY
- Same payload as Case 1, but only 2 objects in `members`.
- **Expected:** **Denied**

---

## 6. `mystery-mind` With 4 Members — Should ALLOW; With 5 Members — Should DENY
- **Location:** `/registrations/student123_mystery-mind`
- `members` length 2, 3, or 4 -> **Allowed**
- `members` length 1 or 5 -> **Denied**

---

## 7. Extra Untrusted Field (`totalFee` or `status`) — Should DENY
- Same payload as Case 1 plus `"totalFee": 1` or `"status": "paid"`.
- **Expected:** **Denied** (`hasOnly()` blocks extra keys)

---

## 8. Unknown Event ID — Should DENY
- **Location:** `/registrations/student123_hacked-event`, `"event": "hacked-event"`
- **Expected:** **Denied**

---

## 9. Read Another Student's Registration — Should DENY
- **Simulation type:** `get`
- **Location:** `/registrations/victimUid_ai-novative` (existing doc where `data.uid == "victimUid"`)
- **Authenticated:** `true` (`uid: "attackerUid"`, no `admin` claim)
- **Expected:** **Denied**

---

## 10. Read Own Registration — Should ALLOW
- **Simulation type:** `get`
- **Location:** `/registrations/student123_ai-novative` (existing doc where `data.uid == "student123"`)
- **Authenticated:** `true` (`uid: "student123"`)
- **Expected:** **Allowed**

---

## 11. Student Tries to Update/Delete Registration — Should DENY
- **Simulation type:** `update` or `delete`
- **Location:** `/registrations/student123_ai-novative`
- **Authenticated:** `true` (`uid: "student123"`, no `admin` claim)
- **Expected:** **Denied**

---

## 12. Admin Reads / Updates Registration via Custom Claim — Should ALLOW
- **Simulation type:** `get` or `update`
- **Location:** `/registrations/student123_ai-novative`
- **Authenticated:** `true` (`uid: "adminUid"`, Custom token payload: `{ "admin": true, "email_verified": true }`)
- **Expected:** **Allowed**
