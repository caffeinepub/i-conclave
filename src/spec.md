# Specification

## Summary
**Goal:** Add a safe “host recovery” flow so the currently signed-in user can regain host/admin controls only when it’s explicitly allowed.

**Planned changes:**
- Backend: Add an authenticated host recovery API that lets the caller claim/reset host/admin privileges only when a deterministic safety condition is met (otherwise return an error and do not change state).
- Backend: Ensure successful host recovery makes the caller pass existing admin checks used by current admin-only functions.
- Frontend: Add a UI path on admin-only pages for non-admin users that shows access denied by default, and conditionally shows a “Become Host / Claim Host Access” call-to-action when host recovery is available.
- Frontend: Implement React Query hooks for host recovery availability (query) and host recovery action (mutation), and on success invalidate/refetch admin-related queries so the UI updates without a full reload.
- Frontend: Provide clear English loading and success/error feedback when attempting host recovery.

**User-visible outcome:** If a user visits an admin-only area without admin access, they see access denied; when recovery is allowed they can click a button to become host/admin again and immediately gain access after success.
