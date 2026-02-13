# Specification

## Summary
**Goal:** Allow an admin/host to grant host/admin access to a member by looking them up via a contact email saved on the member’s profile.

**Planned changes:**
- Extend member profiles to store an optional contact email, and maintain a case-insensitive email-to-principal lookup that stays in sync when the email is added/updated/cleared.
- Add an admin-only backend method to grant host/admin role to the principal associated with a provided email, with clear errors for unauthorized callers or unknown emails.
- Update the profile setup UI to include an optional Email field with basic validation, trimming, and helper text clarifying it’s only for admin lookup (not login).
- Add an admin-only control on the Admin Approvals page to enter an email and grant host/admin access, showing success/error feedback.
- Extend the React Query hooks with a grant-by-email mutation and invalidate relevant admin/authorization queries after success.

**User-visible outcome:** Approved users can optionally add a contact email to their profile, and admins can enter an email on the Admin Approvals page to grant host/admin access to the account that owns that email (with clear success/error messages).
