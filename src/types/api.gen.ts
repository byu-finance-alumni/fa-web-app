/**
 * AUTO-GENERATED — DO NOT EDIT BY HAND.
 *
 * Regenerate with:  npm run gen:api-types
 * Source schema:    <API>/openapi.json
 *
 * Types are derived from the fa-web-api FastAPI OpenAPI schema. CI regenerates
 * this file from the served schema and fails on drift, so it always reflects
 * the deployed backend contract. See scripts/gen-api-types.mjs.
 *
 * (eslint ignores this path; see eslint.config.mjs.)
 */

export interface paths {
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Health
         * @description Liveness check — confirms the API process is up.
         */
        get: operations["health_health_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/health/db": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Health Db
         * @description Readiness check — verifies a live database connection (SELECT 1).
         */
        get: operations["health_db_health_db_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Maintenance Status
         * @description PUBLIC (no auth): is the site in maintenance mode, and what should the
         *     maintenance page say?
         *
         *     Intentionally unauthenticated — a logged-out visitor has to be able to learn
         *     that the site is closed. The response is capped to ``{enabled, message}``
         *     (see ``MaintenanceStatus``): no actor, no timestamps, no version, no
         *     account-shaped data of any kind, so it cannot be used to enumerate anything.
         *     Both fields are single site-wide values that every visitor sees identically.
         *
         *     Served from the same short-lived process cache the request gate uses, so
         *     hammering this endpoint does not translate into database load.
         */
        get: operations["maintenance_status_maintenance_status_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Maintenance State
         * @description Engineer console view: the public status plus who turned it on and when.
         *
         *     Uncached — the console must show the true current value, not a value up to
         *     a few seconds stale.
         */
        get: operations["get_maintenance_state_maintenance_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/enable": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Enable Maintenance
         * @description Turn maintenance mode ON.
         *
         *     Pauses logins and every authenticated request for non-engineers, and ends
         *     the live session of every signed-in non-engineer account. Engineers — the
         *     caller included — keep their session and their access, so this same console
         *     can turn it back off without signing in again.
         *
         *     Rate-limited (``ENABLE_MAINTENANCE_LIMITER``, which resolves the actor
         *     through ``require_engineer``, so the route stays engineer-gated). The
         *     matching ``/disable`` is deliberately NOT limited — see the note on the
         *     limiter for why throttling the recovery direction would be a lockout.
         */
        post: operations["enable_maintenance_maintenance_enable_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/maintenance/disable": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Disable Maintenance
         * @description Turn maintenance mode OFF and restore normal logins.
         *
         *     Reachable while maintenance is ON: ``RequireEngineer`` resolves through the
         *     strict user dependency, whose maintenance gate exempts engineers.
         */
        post: operations["disable_maintenance_maintenance_disable_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Me
         * @description Return the authenticated user's verified identity.
         *
         *     Requires a valid Supabase access token in the `Authorization: Bearer`
         *     header.
         *
         *     NOTE (#189): this deliberately uses the token-only resolver, so it does NOT
         *     reflect single-session validity — a superseded token still gets 200 here. It
         *     is a pure token-identity echo, and session validity has its own purpose-built
         *     endpoint (``GET /auth/session/active``) that the frontend polls. If /me is
         *     ever meant to gate on session validity too, switch it to the session-aware
         *     resolver (``get_current_db_user``) — a scoped change left out here on purpose,
         *     since it would also change the response to a DB ``UserContext``.
         */
        get: operations["me_auth_me_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/context": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Context
         * @description Return the signed-in user resolved against the database, with roles.
         *
         *     Used by the frontend for role-aware UI. Returns 403 if the authenticated
         *     user isn't provisioned (no active `users` row). ``must_change_password``
         *     reflects the current user's force-change flag. ``capabilities`` carries the
         *     user's effective capability codes under the live permission config (#164) so
         *     the UI can show/hide controls — the backend still re-enforces every request.
         *
         *     EXEMPT from the force-password-change gate: a flagged user must be able to
         *     read their own context (to learn they're flagged) — so this depends on the
         *     exempt resolver, not the gated ``get_current_db_user``.
         */
        get: operations["context_auth_context_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Record Login
         * @description Record a successful sign-in for the AUTHENTICATED caller.
         *
         *     Logins happen client-side via Supabase, so the backend has no native login
         *     hook — the frontend calls this exactly once, right after a successful
         *     password sign-in, with the freshly-issued token. It does two things:
         *
         *       1. Stamps ``users.last_login_at`` = now (the column existed but nothing
         *          ever wrote it, so it was always NULL).
         *       2. Inserts a ``login_events`` row (the security log backing the engineer
         *          "Logins" tab; email is snapshotted so the history survives the user's
         *          later deletion).
         *       3. Clears the rolling failed-login counter for this email (#182) — a real
         *          sign-in is the correct, un-abusable place to reset it, so it no longer
         *          runs on every authenticated request.
         *       4. Claims this sign-in as the account's single active session (#147).
         *
         *     Uses the force-password-change-EXEMPT resolver: a user on an admin-issued
         *     temp password has still genuinely signed in, so their login must be recorded
         *     even before they clear the flag. Takes no body and keys only on the token's
         *     own identity, so a caller can only ever record their OWN login.
         *
         *     Best-effort by contract: the frontend never blocks the post-login redirect
         *     on this call. It is deliberately NOT written to ``audit_logs`` — sign-in
         *     events are a security log, not the record-change audit trail.
         *
         *     MAINTENANCE MODE: refused (503 / ``maintenance_mode``) for non-exempt users
         *     while the site-wide pause is on, BEFORE anything is written. That ordering is
         *     the point — this route is what claims ``active_session_id``, so letting it
         *     run would hand a paused user a valid session claim and undo the force-logout
         *     the switch just performed. Engineers are exempt, so an engineer can always
         *     sign back in and reach the console to turn maintenance off.
         */
        post: operations["record_login_auth_login_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/session/active": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Session Active
         * @description Report whether THIS session is still the account's active session (#147).
         *
         *     Uses the force-change-EXEMPT resolver, which does NOT reject a superseded
         *     session (unlike the data routes) — so a superseded device can still ask "am I
         *     still signed in?" and get a clean ``{active: false}`` instead of a 401. The
         *     frontend polls this and, on ``false``, signs the device out and explains why.
         *
         *     Fails OPEN (``active: true``) when the account has no claimed session yet
         *     (``active_session_id`` NULL — e.g. a session predating this feature) or the
         *     token carried no ``session_id``, so nobody is spuriously logged out.
         */
        get: operations["session_active_auth_session_active_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Logout
         * @description End the caller's session on the API at sign-out.
         *
         *     The frontend calls this right BEFORE the Supabase sign-out, best-effort.
         *     Supabase's sign-out ends the refresh token, but the access token already
         *     issued is verified by signature alone and would otherwise keep working here
         *     until it expires (~1 hour). This stamps ``users.active_session_id`` with a
         *     never-matching sentinel, so ``_enforce_single_session`` rejects that same
         *     token (401 ``session_superseded``) on the very next request.
         *
         *     Only the caller's OWN current session is ended: the stamp is a single
         *     conditional UPDATE that applies only while the account's active session is
         *     this token's session (or unclaimed, NULL — the fail-open state in which this
         *     token would otherwise stay accepted). If a newer sign-in elsewhere has
         *     already claimed the account, nothing is written and that device is
         *     unaffected. ``active_session_at`` moves to now, so an older surviving
         *     session cannot re-claim the account through ``POST /auth/login``; a genuine
         *     new sign-in (a newer ``auth.sessions`` row) still can — engineers included,
         *     so this can never lock an engineer out.
         *
         *     Uses the force-password-change-EXEMPT resolver (it does not reject a
         *     superseded session or a paused site), so sign-out always works; it reads and
         *     writes only the caller's own row, keyed on the token's identity.
         */
        post: operations["logout_auth_logout_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/password/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Password Complete
         * @description Clear the force-password-change flag for the AUTHENTICATED caller.
         *
         *     DEPRECATED (#592) — superseded by ``POST /auth/password/change``, which
         *     sets the password itself and only then clears the flag. This route clears
         *     the flag on the caller's word alone, so a user can keep the admin-issued
         *     temp password and still get through the gate. It is kept ONLY so app builds
         *     deployed before the switch keep working while both sides roll out.
         *     TODO(#592 follow-up, added 2026-10-07): delete this route once the app
         *     calling ``/auth/password/change`` is live in prod.
         *
         *     Until then it carries the same session + maintenance gates as the new route
         *     (appsec review 2026-10-07): it is on the force-change-exempt resolver, so
         *     without them a superseded or engineer-REVOKED session could still clear the
         *     flag.
         *
         *     EXEMPT from the force-password-change gate (it depends on the exempt
         *     resolver): this is the very endpoint a flagged user calls to clear the flag,
         *     so it must remain reachable while ``must_change_password`` is true.
         *
         *     Called by the frontend AFTER the user has set a new password via their own
         *     Supabase session (the actual password change happens client-side). This
         *     endpoint only flips ``users.must_change_password`` to false, and ONLY for
         *     the token's own user — it takes no id and so can never clear anyone else's
         *     flag. Any role may call it (it is a self-service action, not an admin one).
         *
         *     Idempotent: a caller whose flag is already false simply gets a 200 and no
         *     audit row is written.
         */
        post: operations["password_complete_auth_password_complete_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/password/change": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Password Change
         * @description Finish a FORCED password change server-side (#592).
         *
         *     Replaces the old two-step flow (the browser set the password through its own
         *     Supabase session, then told ``/auth/password/complete`` it had) in which the
         *     API cleared ``must_change_password`` without any evidence the password had
         *     changed. Here the API sets the password itself through the Supabase Admin
         *     API and clears the flag only after that succeeded — so a cleared flag always
         *     means the temp password is gone.
         *
         *     Rules, in order:
         *
         *       * Only while the caller's ``must_change_password`` flag is set; otherwise
         *         409. This is not a general "change my password" endpoint — without the
         *         flag it would turn a stolen access token into a permanent password
         *         without ever knowing the old one.
         *       * The token must be the account's ACTIVE session (#147): a superseded or
         *         engineer-revoked session is refused (``session_superseded``) even though
         *         this route uses the force-change-exempt resolver. Maintenance mode
         *         refuses it too (503), like any other write.
         *       * Same strength rules as the app's form: at least 8 characters, at most 72
         *         bytes, not the account's email address (case-insensitive). 422.
         *       * Not the current (temporary) password, when that can be checked
         *         (``supabase_admin.password_matches_current``). 422.
         *
         *     A Supabase failure is a 502 and the flag stays set, so the user can retry.
         *     Rate limited per user (``auth:change_password``, 5/10 min), counted only
         *     once the request has passed the flag and strength checks — a 409 or a
         *     "too short" 422 does not spend the budget; a temp-password guess does. Audited as
         *     ``password_changed``, like the route it replaces; the password itself is
         *     never logged or stored here.
         */
        post: operations["password_change_auth_password_change_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login/precheck": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Login Precheck
         * @description Return whether a login for this email may proceed right now (read-only).
         *
         *     Unauthenticated. The frontend calls this before attempting the Supabase
         *     sign-in and refuses to attempt it when ``allowed`` is false, collapsing both
         *     throttle reasons into one generic message.
         *
         *     Per-IP rate limited (#423). The limiter is a ROUTE dependency, so it resolves
         *     before the body does and cannot see the email — a 429 is a property of the
         *     caller, never of the account, which is what keeps it out of the
         *     anti-enumeration contract. The frontend fails open on any non-OK response, so
         *     being throttled here skips the pre-check rather than blocking a sign-in.
         *
         *     AUTOMATIC BLOCK (#457): if the forwarded source address is under a block,
         *     this refuses BEFORE the email is looked up at all — so the refusal is a
         *     property of the caller and cannot say anything about the account. This is the
         *     call that actually stops the attempt: the frontend does not attempt the
         *     Supabase sign-in when ``allowed`` is false. It needs ``context.ip_address``
         *     in the body to do it; a client that sends only ``email`` is unaffected here
         *     and is refused on the record call instead.
         *
         *     SCOPE. The block is consulted HERE and on ``/auth/login/record``, and
         *     nowhere else in the application. The public survey — the only public page,
         *     used by alumni worldwide — never touches it.
         */
        post: operations["login_precheck_auth_login_precheck_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login/record": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Login Record
         * @description Record a login attempt outcome and return the resulting throttle status.
         *
         *     Unauthenticated. Only FAILURES are accumulated here: a failure may trip the
         *     short cooldown and NOTHING longer — it never arms, extends or re-arms the
         *     24h hard lock, because anyone can send a failure for any email (BT-1103-1).
         *     A ``success=true`` from
         *     this unauthenticated caller is deliberately IGNORED — it must NOT clear the
         *     rolling counter, because an attacker could otherwise POST ``{email,
         *     success:true}`` to wipe a legitimately-set cooldown and brute-force
         *     unbounded. The genuine success-clear happens on the AUTHENTICATED path
         *     (``POST /auth/login`` -> ``_clear_login_attempts``), which only a real,
         *     signed-in user can reach.
         *
         *     The ``reason`` is counter-derived, so a real account, a hard-locked account
         *     and an unknown address get the same body on the same failure count
         *     (anti-enumeration).
         *
         *     On a failure, in addition to bumping the rolling counter, a per-attempt
         *     ``login_failures`` row is logged (attempted email snapshotted + forwarded IP /
         *     geo / reason) so the engineer Login-failures tab can show who failed, when,
         *     and from where. That insert is BEST-EFFORT: a logging failure is swallowed so
         *     it can never break the throttle response, and it is a pure side-effect — the
         *     response body is unchanged, preserving the anti-enumeration behavior.
         *
         *     Per-IP rate limited (#423), on the same route-dependency-before-the-body
         *     basis as ``/auth/login/precheck``.
         *
         *     AUTOMATIC BLOCK (#457): a source under a block is refused here with the same
         *     generic, account-independent status the pre-check returns, and nothing at all
         *     is written for it. See the comment at the top of the body.
         *
         *     RETENTION (#423): the failure path also triggers the expired-record purge,
         *     at most once an hour per process. It is hooked HERE, and nowhere else, on
         *     purpose — this route is the only thing in the app that CREATES a row in
         *     either table, so the growth and the cleanup share one trigger and the cleanup
         *     runs hardest exactly when the abuse is happening (the only other writers
         *     DELETE: ``_clear_login_attempts`` on a real sign-in and on an admin password
         *     reset). The alternative was a cron entry, but the project has exactly
         *     one cron surface (``/survey/cron/run``, wired from vercel.json) and a second
         *     one is a second unauthenticated-by-secret endpoint to own; folding this into
         *     that existing job instead would be a fine follow-up. Deliberately NOT hooked
         *     on the success path or on ``/auth/login/precheck``: neither creates rows, and
         *     both are on the critical path of a real sign-in.
         */
        post: operations["login_record_auth_login_record_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Alumni */
        get: operations["list_alumni_alumni_get"];
        put?: never;
        /**
         * Create Alumni
         * @description Create an alumnus. Returns the saved record plus any soft duplicate
         *     warnings (``duplicate_warnings``) the write raised — see #627. Exact
         *     ``byu_id`` / ``net_id`` collisions still 409 instead.
         */
        post: operations["create_alumni_alumni_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/filter-options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Alumni Filter Options
         * @description Distinct option lists for the advanced-filter panel's multi-selects.
         *
         *     Declared before the ``/{alumni_id}`` routes so the literal path always wins
         *     (``alumni_id`` is int-typed, so a non-numeric segment can't match it anyway).
         */
        get: operations["alumni_filter_options_alumni_filter_options_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/headshot": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Headshot
         * @description Return a short-lived signed URL for the alumnus's headshot, or
         *     ``{"url": null}`` when none is set. Any authenticated view role may fetch it
         *     (the headshot shows on the profile); the bucket is private so the signed URL
         *     is the only way to view the image and it expires within the hour.
         *
         *     A caller without ``can_edit_alumni`` gets the app-relative proxy path
         *     (``/api/headshot/<id>``) instead of the signed URL, which would disclose the
         *     net ID — see ``_HEADSHOT_PROXY_PATH``.
         */
        get: operations["get_headshot_alumni__alumni_id__headshot_get"];
        /**
         * Upload Headshot
         * @description Upload or replace an alumnus's headshot (full_access and up).
         *
         *     Stored PRIVATELY in the ``headshots`` bucket, keyed by the alumnus's net ID,
         *     overwriting any existing image. Only JPEG/PNG/WebP within the upload cap are
         *     accepted; the image is only ever served back via a short-lived signed URL.
         */
        put: operations["upload_headshot_alumni__alumni_id__headshot_put"];
        post?: never;
        /**
         * Delete Headshot
         * @description Remove an alumnus's headshot (full_access and up). A missing image is a
         *     no-op (still 204).
         */
        delete: operations["delete_headshot_alumni__alumni_id__headshot_delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/headshot/upload-url": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Headshot Upload Url
         * @description Mint a short-lived signed URL the browser PUTs the image to DIRECTLY
         *     (full_access and up). This bypasses the ~4.5 MB request-body cap on our
         *     serverless functions, so headshots up to the bucket limit (20 MB) work.
         *
         *     The token is scoped to exactly this alumnus's object key (their net ID), so
         *     the browser can only write that one path and never sees the service key.
         *     Supabase enforces the bucket's size + JPEG/PNG/WebP allow-list on the PUT.
         *
         *     We log an ``upload_headshot_started`` audit HERE: minting is the necessary
         *     precondition for any image change and is fully attributable, so the FERPA
         *     trail can't be lost if the browser never reaches confirm (dropped connection
         *     / closed tab). Confirm writes the terminal ``upload_headshot`` (success) or
         *     ``upload_headshot_rejected`` once the object is validated, so this "started"
         *     row never masquerades as a completed, conforming upload.
         */
        post: operations["create_headshot_upload_url_alumni__alumni_id__headshot_upload_url_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/headshot/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirm Headshot Upload
         * @description Validate + record the outcome of a direct-to-storage headshot upload
         *     (full_access and up). Writes the terminal audit so the trail reflects reality:
         *     ``upload_headshot`` when a conforming object is present, or
         *     ``upload_headshot_rejected`` when the uploaded object violates the contract
         *     (the attribution for the attempt is already on the mint's
         *     ``upload_headshot_started`` row).
         *
         *     THE OBJECT IS RE-ENCODED, NOT JUST INSPECTED. The cheap checks below (type,
         *     size, magic bytes) run first because they refuse an obviously wrong object
         *     without pulling up to 20 MiB across the wire; what actually decides the
         *     outcome is :func:`_normalise_stored_headshot`, which downloads the whole
         *     object, decodes it, and writes OUR JPEG back over the same key. A 16-byte
         *     check is a check on a PREFIX: a JPEG magic number followed by an HTML payload
         *     passes it, and every byte of EXIF — GPS included — survives it. Re-encoding
         *     is the only thing that removes what the prefix check cannot see, and it is
         *     what makes the client-side cropper enforced rather than merely hoped for.
         *
         *     ⚠️ KNOWN WINDOW, stated rather than hidden: the browser PUTs to the
         *     alumnus's LIVE object key, so between that PUT landing and the re-upload
         *     here, the raw uploaded bytes ARE the alumnus's headshot and any view-role
         *     user loading the profile would be served them. If the browser never reaches
         *     confirm (closed tab, dropped connection) they stay that way — the same gap
         *     the ``upload_headshot_started`` audit exists to make visible. Closing it
         *     needs a staging key the confirm promotes from, which changes the mint
         *     contract and the frontend; it is not this change.
         *
         *     Defense-in-depth: the bucket's own allow-list/size-limit is the primary guard
         *     on the direct PUT, but we re-check the object's type + size here AND sniff its
         *     real leading bytes, deleting anything outside the contract, so a bucket
         *     misconfig can't silently let a bad file through. The PROBE fails open — a
         *     hiccup reading 16 bytes falls back to a plain existence check rather than
         *     rejecting a legitimate upload — but the normalisation read that follows does
         *     NOT, because that one is the control and not a redundant re-check.
         *
         *     The byte sniff was the load-bearing half (#419). Nothing about the object here
         *     was chosen by us: the browser PUT it straight to storage and picked its own
         *     ``Content-Type``, exactly like the multipart header on the single-request
         *     upload above. This path used to check only that declared type, so anyone with
         *     the photo capability could mint a legitimate signed URL, skip the cropper, PUT
         *     arbitrary bytes labelled ``image/jpeg`` and have them audited
         *     ``upload_headshot`` and served back as a verified headshot. The bulk-import
         *     sibling (:func:`_verify_landed_headshot`) always sniffed; this one had drifted,
         *     and the two still share :func:`_sniffed_head_error` so they cannot drift again.
         *     Bulk deliberately stops at the sniff — see ``_normalise_stored_headshot`` for
         *     why 100 objects cannot be re-encoded in one invocation.
         */
        post: operations["confirm_headshot_upload_alumni__alumni_id__headshot_confirm_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/headshots/urls": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Headshot Urls
         * @description Signed headshot URLs for a BATCH of alumni, keyed by ``alumni_id``.
         *
         *     The roster used to call ``GET /alumni/{id}/headshot`` once per visible row —
         *     25 function invocations and 25 single-row ``SELECT``s to render one page (a
         *     textbook N+1). This does the same work in one request: one query for all the
         *     net IDs, then storage round-trips only for the alumni that actually have one.
         *     Ids are deduplicated first, so the same alumnus is never signed twice in a
         *     single call.
         *
         *     Same read gate as the single-headshot route (any view role). An id that
         *     doesn't exist, an alumnus with no net ID, or one with no image on file all
         *     come back ``null`` — the list falls back to the initials avatar — because a
         *     roster must not fail because one row has no photo.
         */
        get: operations["get_headshot_urls_alumni_headshots_urls_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/headshot/image": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Headshot Image
         * @description Stream the alumnus's headshot IMAGE itself (any view role).
         *
         *     The backing read for the app's ``/api/headshot/<id>`` route handler, which
         *     is what a non-editor's ``<img src>`` points at (see ``_HEADSHOT_PROXY_PATH``).
         *     Same gate and archived rule as ``GET /alumni/{id}/headshot``. Every "nothing
         *     to show" case — no net ID, nothing stored, bytes that are not a JPEG/PNG/WebP
         *     — is a plain 404 so the avatar falls back to initials, and nothing in the
         *     response (body, headers, error message) names the net ID or the bucket.
         *
         *     The bytes are SNIFFED, never trusted: the served ``Content-Type`` comes from
         *     the magic bytes, and anything else is refused rather than sent with a label
         *     a browser might act on. ``nosniff`` pins that.
         */
        get: operations["get_headshot_image_alumni__alumni_id__headshot_image_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/headshots/bulk/upload-urls": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Bulk Headshot Upload Urls
         * @description Mint per-file signed upload URLs for a bulk photo import (full_access+).
         *
         *     Takes FILE NAMES ONLY — no image bytes — so the request stays a few KB no
         *     matter how big the batch is. Each name's net ID is its basename minus the
         *     extension, matched to an alumnus case-insensitively; a name that matches
         *     nobody, or isn't a JPEG/PNG/WebP, comes back reported and WITHOUT a URL, so
         *     it can never be uploaded. Every minted URL is scoped by the server to that
         *     alumnus's own object key, so the browser never chooses where bytes land and
         *     never sees the service key.
         *
         *     Like the single-headshot route, minting writes an ``upload_headshot_started``
         *     audit row: it is the attributable precondition for an image change, so the
         *     FERPA trail survives a browser that never reaches confirm. Confirm writes the
         *     terminal ``upload_headshot`` / ``upload_headshot_rejected``.
         */
        post: operations["create_bulk_headshot_upload_urls_alumni_headshots_bulk_upload_urls_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/headshots/bulk/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirm Bulk Headshot Upload
         * @description Validate + audit the objects a bulk photo import landed (full_access+).
         *
         *     Takes every file in the batch with the browser's per-file upload outcome and
         *     returns the authoritative report the wizard renders (``matched`` /
         *     ``no_match`` / ``invalid`` / ``error`` plus tallies). Nothing the browser
         *     sends is trusted: net IDs are re-derived, alumni re-resolved, and each landed
         *     object re-validated (type, size, sniffed magic bytes). A non-conforming
         *     object is DELETED and audited ``upload_headshot_rejected``; a conforming one
         *     is audited ``upload_headshot``, exactly like the single-headshot path.
         *
         *     The per-file ``uploaded`` flag decides only what we REPORT, never whether we
         *     look. Every matched alumnus's object is probed either way, so a client that
         *     PUTs a bad image and then claims the upload failed can't skip validation and
         *     leave that object sitting in the bucket. Conversely, a file the client says
         *     failed is never audited ``upload_headshot`` even if a conforming object is
         *     present — that object may be the alumnus's PREVIOUS headshot, and a failed
         *     upload must not be recorded as a successful one.
         */
        post: operations["confirm_bulk_headshot_upload_alumni_headshots_bulk_confirm_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/import/template": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Alumni Import Template
         * @description Download the bulk-import CSV template (full_access). ``kind=alumni`` (the
         *     default) returns the full Alumni columns; ``kind=friend`` returns the curated
         *     friend (non-alumni contact) column set (#294). Same column source as the xlsx
         *     intake template.
         */
        get: operations["alumni_import_template_alumni_import_template_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/import/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview Import Alumni
         * @description Dry-run a bulk CSV import (full_access, NO writes).
         *
         *     Parses + maps the uploaded CSV against the template columns for ``kind``
         *     (``alumni`` default, or ``friend`` for non-alumni contacts, #294), then
         *     evaluates every row (clean + duplicate-detect against the DB and earlier
         *     rows in the file + completeness warnings). Returns the full preview report;
         *     a bad header set surfaces as ``columns_ok: false`` with ``header_errors``.
         */
        post: operations["preview_import_alumni_alumni_import_preview_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Import Alumni
         * @description Commit a bulk CSV import (full_access). ``kind=friend`` imports non-alumni
         *     contacts (``is_alumni=false``, #294); ``kind=alumni`` (default) imports
         *     alumni. Re-evaluates and inserts every importable row in one transaction
         *     (audit logging fires per row); rejected rows are skipped and reported. A bad
         *     header set imports nothing.
         */
        post: operations["import_alumni_alumni_import_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/import/update/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview Update Import Alumni
         * @description Dry-run a bulk UPDATE from an uploaded CSV (full_access, NO writes).
         *
         *     Maps whichever of the alumni template columns the file carries (a Net ID or
         *     BYU ID column is required; unrecognized columns are ignored and echoed in
         *     ``ignored_columns``), then for each row resolves the match (BYU ID -> Net ID,
         *     active only) and computes a per-field diff against the CURRENT stored values.
         *     Returns the structured preview; an unusable header row surfaces as
         *     ``columns_ok: false``.
         */
        post: operations["preview_update_import_alumni_alumni_import_update_preview_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/import/update": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Update Import Alumni
         * @description Commit a bulk UPDATE from an uploaded CSV (full_access).
         *
         *     Re-evaluates and applies every matched, changed row in one transaction, each
         *     through the single-record edit path (so cleaning + provenance + per-field
         *     audit fire). Parses with the same partial header rules as the preview, so the
         *     two agree on which columns count. Blank cells are left unchanged, columns the
         *     file omits are left unchanged, unrecognized columns are ignored; unmatched
         *     rows are reported, never created; rows with no effective change are reported
         *     ``unchanged``. An unusable header row updates nothing.
         *
         *     Name guard (api#734): a row whose BYU ID / Net ID matches but whose name
         *     clearly belongs to someone else is SKIPPED (``skipped_name_mismatch``)
         *     unless its 1-based row number is listed in ``apply_anyway_rows``
         *     (comma-separated) — the preview's "Apply anyway" tick. The mismatch itself
         *     is recomputed server-side; the field can only override, never suppress.
         */
        post: operations["update_import_alumni_alumni_import_update_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/import/update/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Cohort Update Template
         * @description Download an ACTIVE cohort as a FILLED intake-template CSV (full_access).
         *
         *     Pick the cohort by EITHER ``grad_year`` (the BYU graduation year) OR
         *     ``class_year`` (the Marriott "Class of" year) — provide exactly one. Powers
         *     the round-trip: download the cohort in the EXACT import-template column
         *     format, edit cells offline, then re-upload through ``POST
         *     /alumni/import/update`` (which matches by BYU ID / Net ID and applies only
         *     the changed cells). Both years are validated to the alumni-schema bounds. A
         *     cohort larger than the export cap is a 413 asking the caller to narrow it
         *     down. Audit-logged (``export_alumni``) like the other exports.
         *
         *     A non-editor holding ``alumni.export`` gets the file WITHOUT the columns
         *     their reads null (Net ID, BYU ID, birthday, residence, ...) — it can't be
         *     re-uploaded by them anyway (that needs ``alumni.import``).
         */
        get: operations["export_cohort_update_template_alumni_import_update_export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/export/columns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Alumni Export Columns
         * @description The catalog of exportable columns + the default-checked selection, for the
         *     export column picker (full_access). A non-editor holding ``alumni.export`` is
         *     not offered the columns their reads null (see
         *     ``alumni_export.visible_columns``).
         */
        get: operations["alumni_export_columns_alumni_export_columns_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Export Alumni
         * @description Export the filtered alumni list as CSV with the chosen columns
         *     (full_access). Hits the SAME population the list view shows: the body
         *     mirrors every ``GET /alumni`` filter and runs the same
         *     ``build_alumni_query`` predicates, with ``near``/``radius`` re-resolved
         *     through the same geocoding path (#366).
         *
         *     An unknown column key is a 422; so is an unknown designation token or a
         *     ``near`` phrase that can't be pinpointed — both fail closed rather than
         *     dropping the predicate and handing back a wider population than the list
         *     showed. A result set larger than the export cap is a 413 asking the caller to
         *     narrow filters. Audit-logged (``export_alumni``).
         *
         *     A non-editor holding ``alumni.export`` gets the columns their reads null
         *     STRIPPED from the selection (not a 403 — the rest of the export still
         *     works); a selection with nothing left after that is a 422.
         */
        post: operations["export_alumni_alumni_export_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Alumni
         * @description Single lightweight alumni core record.
         *
         *     Archived records 404 (they were removed from the directory). view_only
         *     ("Professor") callers receive a FERPA-minimized record — sensitive PII,
         *     notes, and import provenance are nulled. Audit-logged as ``view_alumni``
         *     (#591): for an editor this record carries byu_id, birth date and notes, so
         *     it is as much a disclosure as the profile aggregate.
         */
        get: operations["get_alumni_alumni__alumni_id__get"];
        put?: never;
        post?: never;
        /**
         * Archive Alumni
         * @description Soft-delete (archive) an alumni record.
         */
        delete: operations["archive_alumni_alumni__alumni_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Alumni
         * @description Update an alumnus. Returns the saved record plus any soft duplicate
         *     warnings (``duplicate_warnings``) — the rename case in #627: the checks run
         *     against the stored row with this patch overlaid, so a partial edit that only
         *     sends the name fields is still measured against the record's real graduation
         *     year. Warnings never block; exact ID collisions still 409.
         *
         *     CHANGING ``is_alumni`` / ``deceased`` / ``net_id`` / ``byu_id`` additionally
         *     needs ``alumni.archive`` (#593): flipping ``is_alumni`` off archives the
         *     record out of the directory in all but name, so ``alumni.edit`` alone
         *     (student) must not be able to do it. Re-sending the stored value is fine; a
         *     real change without the capability is a 403 and nothing is written.
         */
        patch: operations["update_alumni_alumni__alumni_id__patch"];
        trace?: never;
    };
    "/alumni/{alumni_id}/profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Alumni Profile
         * @description Full profile aggregate (core + contact, career, employment, leadership,
         *     engagement, surveys, interactions, tasks, attachments, Pay It Forward, audit)
         *     for the tabs.
         *
         *     Archived records 404. Follow-up tasks are edit-only: view_only ("Professor")
         *     users get an empty ``tasks`` list AND a FERPA-minimized aggregate (sensitive
         *     PII nulled, free-text notes and audit trail stripped) — enforced here, not
         *     just hidden in the UI. Anyone with edit access — engineer / super_admin /
         *     full_access / student — sees all. The disclosure is audit-logged
         *     (``view_profile``).
         *
         *     The ``pay_it_forward`` roll-up (#403) always includes the donation count and
         *     last-gift date, but its dollar amounts are gated to amount-viewers
         *     (``donations.view``, #379 — seeded to exactly the roles that previously held
         *     ``alumni.full``), mirroring the donations endpoints.
         */
        get: operations["get_alumni_profile_alumni__alumni_id__profile_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Alumni Profile
         * @description Server-side, audited profile export (full_access).
         *
         *     Returns the full profile aggregate as a MINIMIZED JSON body: the embedded
         *     ``audit`` trail is excluded and internal user PKs (interaction ``user_id``,
         *     task ``assigned_to_user_id``) are never present. Writes an ``export_profile``
         *     audit row before returning. Archived records 404. The frontend calls this
         *     instead of doing a client-side export.
         *
         *     Scoped exactly like ``GET /{alumni_id}/profile``: a non-editor holding
         *     ``alumni.export`` gets the same view_only-minimized aggregate (no tasks,
         *     sensitive PII / residence / notes nulled), and the Pay It Forward dollar
         *     amounts only with ``donations.view``.
         */
        get: operations["export_alumni_profile_alumni__alumni_id__export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/interactions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add Interaction
         * @description Log an interaction on an alumni's timeline.
         *
         *     Gated on the ``interactions.create`` capability (#379), which is seeded to
         *     EVERY role — including view_only ("Professor"): adding an interaction is the
         *     one timeline write a professor may perform (#129), and it is now its own
         *     grantable capability rather than a special case buried in the view guard.
         *     The row is stamped with the actor's user id so ownership gates edit / delete
         *     for users without ``alumni.edit``.
         */
        post: operations["add_interaction_alumni__alumni_id__interactions_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/interactions/{interaction_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Interaction
         * @description Delete an interaction from an alumni's timeline. 404 if the row is missing
         *     or belongs to another alumnus.
         *
         *     Same gate as the edit route: ``interactions.create`` to reach it at all, plus
         *     ``alumni.edit`` to remove an interaction somebody else logged (#129/#379).
         */
        delete: operations["delete_interaction_alumni__alumni_id__interactions__interaction_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Interaction
         * @description Edit an interaction on an alumni's timeline. 404 if the row is missing or
         *     belongs to another alumnus.
         *
         *     Requires ``interactions.create`` (#379, held by every role by default).
         *     Holders who ALSO hold ``alumni.edit`` may amend ANY interaction; a holder
         *     without it — a professor, by default — may amend only the interactions they
         *     logged themselves, and gets 403 on someone else's (#129).
         *
         *     ``can_edit_others`` is resolved from the LIVE permission config rather than
         *     from a hardcoded role list, so an engineer who grants ``alumni.edit`` to a
         *     role in the permission editor actually widens this too.
         */
        patch: operations["update_interaction_alumni__alumni_id__interactions__interaction_id__patch"];
        trace?: never;
    };
    "/alumni/{alumni_id}/custom-engagements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Custom Engagements
         * @description The alum's custom engagements (api#744), newest first. Any role that
         *     can read the profile; the profile payload carries the same list as
         *     ``custom_engagements``. ``can_delete`` is resolved for the caller.
         */
        get: operations["list_custom_engagements_alumni__alumni_id__custom_engagements_get"];
        put?: never;
        /**
         * Add Custom Engagement
         * @description Add a custom engagement -- a free-text label plus month and year -- to
         *     the alum's Engagement history (api#744).
         *
         *     Same gate (and the same write throttle) as logging an interaction:
         *     ``interactions.create``, held by every role by default, professors
         *     included. Audited as ``add_custom_engagement``.
         */
        post: operations["add_custom_engagement_alumni__alumni_id__custom_engagements_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/custom-engagements/{custom_engagement_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Custom Engagement
         * @description Remove a custom engagement (api#744). 404 if missing or on another alum.
         *
         *     Same rule as deleting an interaction: ``interactions.create`` to reach it,
         *     plus ``alumni.edit`` to remove one somebody else added. Audited as
         *     ``delete_custom_engagement`` with what the chip said.
         */
        delete: operations["delete_custom_engagement_alumni__alumni_id__custom_engagements__custom_engagement_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/tasks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add Task
         * @description Create a follow-up task for an alumni (full_access).
         */
        post: operations["add_task_alumni__alumni_id__tasks_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/tasks/{task_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update Task Completion
         * @description Toggle a follow-up task's completion state (full_access).
         */
        patch: operations["update_task_completion_alumni__alumni_id__tasks__task_id__patch"];
        trace?: never;
    };
    "/alumni/{alumni_id}/employment": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add Employment
         * @description Add a prior role to an alumni's employment history (full_access).
         */
        post: operations["add_employment_alumni__alumni_id__employment_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/employment/{employment_history_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Employment
         * @description Delete a prior role from an alumni's employment history (full_access). 404
         *     if the row is missing or belongs to another alumnus.
         */
        delete: operations["delete_employment_alumni__alumni_id__employment__employment_history_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Employment
         * @description Edit a prior role on an alumni's employment history (full_access). 404 if
         *     the row is missing or belongs to another alumnus.
         */
        patch: operations["update_employment_alumni__alumni_id__employment__employment_history_id__patch"];
        trace?: never;
    };
    "/alumni/{alumni_id}/education": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add Education
         * @description Add an education entry to an alumni's record (full_access).
         */
        post: operations["add_education_alumni__alumni_id__education_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/education/{education_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Education
         * @description Delete an education entry from an alumni's record (full_access). 404 if the
         *     row is missing or belongs to another alumnus.
         */
        delete: operations["delete_education_alumni__alumni_id__education__education_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Education
         * @description Edit an education entry on an alumni's record (full_access). 404 if the
         *     row is missing or belongs to another alumnus.
         */
        patch: operations["update_education_alumni__alumni_id__education__education_id__patch"];
        trace?: never;
    };
    "/alumni/{alumni_id}/leadership": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add Leadership
         * @description Add a Finance Society leadership entry to an alumni (full_access).
         */
        post: operations["add_leadership_alumni__alumni_id__leadership_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/leadership/{finance_society_leadership_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Leadership
         * @description Delete a Finance Society leadership entry (full_access). 404 if the row is
         *     missing or belongs to another alumnus.
         */
        delete: operations["delete_leadership_alumni__alumni_id__leadership__finance_society_leadership_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Leadership
         * @description Edit a Finance Society leadership entry (full_access). 404 if the row is
         *     missing or belongs to another alumnus.
         */
        patch: operations["update_leadership_alumni__alumni_id__leadership__finance_society_leadership_id__patch"];
        trace?: never;
    };
    "/alumni/{alumni_id}/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add Tag
         * @description Attach a canonical engagement tag to an alumni (full_access). Returns the
         *     resulting tag list. Idempotent.
         */
        post: operations["add_tag_alumni__alumni_id__tags_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/tags/{tag}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove Tag
         * @description Detach a tag from an alumni (full_access). Returns the resulting tag list.
         *     404 if the alumni doesn't have that tag.
         */
        delete: operations["remove_tag_alumni__alumni_id__tags__tag__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/status-labels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add Status Label
         * @description Attach a canonical status label to an alumni (full_access). Returns the
         *     resulting label list. Idempotent.
         */
        post: operations["add_status_label_alumni__alumni_id__status_labels_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/status-labels/{label}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove Status Label
         * @description Detach a status label from an alumni (full_access). Returns the resulting
         *     label list. 404 if the alumni doesn't have that label.
         */
        delete: operations["remove_status_label_alumni__alumni_id__status_labels__label__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add Event Attendance
         * @description Mark an alumni as an attendee of an existing event (full_access). 404 if
         *     the event/alumni is unknown; 409 if attendance already exists.
         */
        post: operations["add_event_attendance_alumni__alumni_id__events_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview Create Alumni
         * @description Dry-run data-hygiene preview for a NEW alumni (full_access, no writes).
         *
         *     Returns ``{cleaned, changes, warnings, blockers}`` — the cleaned (normalized)
         *     payload, the per-field changes cleaning would make, soft warnings (completeness
         *     + fuzzy possible-duplicates), and exact-duplicate blockers (a non-empty list
         *     means the real POST would 409). The preview reads stored data, so it is
         *     audit-logged (``preview``).
         */
        post: operations["preview_create_alumni_alumni_preview_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview Update Alumni
         * @description Dry-run data-hygiene preview for an EDIT (full_access, no writes).
         *
         *     Loads the current record (404 if missing/archived) and computes the preview
         *     against the EFFECTIVE record (the cleaned partial overlaid on the stored
         *     values) so duplicate + completeness checks reflect the resulting state. The
         *     preview reads stored data, so it is audit-logged (``preview``).
         */
        post: operations["preview_update_alumni_alumni__alumni_id__preview_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/confirm-current": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirm Alumni Current
         * @description "Info confirmed" (#605): mark the profile as checked today, changing no
         *     data.
         *
         *     Bumps the record's "Last updated" to now and attributes it to the caller
         *     (the same provenance a real edit stamps), and stamps the current role's
         *     `last_verified_at` when there is one. Gated like `PATCH /alumni/{id}`
         *     (`alumni.edit`). 404 for an unknown or archived record. Audit-logged as
         *     `confirm_current`. Returns the same `AlumniWriteResult` as the edit, with
         *     an empty `duplicate_warnings`.
         */
        post: operations["confirm_alumni_current_alumni__alumni_id__confirm_current_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Restore Alumni
         * @description Restore (unarchive) a previously archived alumni record.
         */
        post: operations["restore_alumni_alumni__alumni_id__restore_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/alumni/{alumni_id}/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Alumni History
         * @description Recorded changes to one alumnus, one entry per save, newest first.
         *
         *     Editor tier: requires ``alumni.edit`` (student and up by default; NOT
         *     view_only). Only changes are returned — read/disclosure rows never are.
         *     Each field change carries its ``audit_id`` for a future restore. Values are
         *     scoped like the profile read for the caller's role (and removed or
         *     superseded note / interaction text only from full_access up), archived records 404,
         *     and the read is audit-logged (``view_history``). Field-level history begins
         *     2026-08-18 (``history_starts``); there is no backfill.
         */
        get: operations["get_alumni_history_alumni__alumni_id__history_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dashboard/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Summary
         * @description KPIs, distributions (cohort / top employers / by state), and recent
         *     activity for the dashboard.
         *
         *     Aggregate counts only — no per-alumnus identity is returned, so (unlike the
         *     per-row drill-downs in this module) it deliberately writes no record-of-
         *     disclosure audit row. Drill-downs reached from the tiles audit their own
         *     reads.
         */
        get: operations["summary_dashboard_summary_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dashboard/other-industries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Other Industries
         * @description The people in the industry chart's "Other" bar, grouped by SECONDARY
         *     industry (fa-web-app#936). Aggregate counts only, like ``/summary``.
         *
         *     The population is ``build_alumni_query(industry_group="other")`` — the very
         *     statement the alumni list runs for ``?industry_group=other`` — so the rows
         *     sum to that list's total. Each stored secondary value is folded into its
         *     group by ``secondary_industry_groups``, the same grouper the list's
         *     ``secondary_industry_group`` / ``no_secondary_industry`` filters resolve
         *     through, so a row's count equals the list (and CSV) it links to.
         *
         *     current_employment is unique per alumnus, so grouping on its secondary
         *     column counts each person exactly once.
         */
        get: operations["other_industries_dashboard_other_industries_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dashboard/birthdays": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Birthdays
         * @description Active alumni whose birthday falls in the current calendar month, ordered
         *     by day-of-month ascending (earliest in the month first). Each row carries
         *     the alumnus's current/most-recent employer via the same correlated scalar
         *     subquery the alumni list uses, so the value matches that view exactly.
         *
         *     Filters on the month component of ``birth_date`` (the year is irrelevant for
         *     a recurring birthday). Aggregation/derivation happens in PostgreSQL.
         *
         *     FERPA: the full date of birth (incl. year) is sensitive PII and is NOT needed
         *     to wish someone a happy birthday — so this view-only endpoint returns only the
         *     recurring month+day (``birth_month`` / ``birth_day``), never the birth year,
         *     so view_only users can't harvest full DOBs. The disclosure is audited.
         *
         *     Returns, e.g.
         *     [{"id": 7, "first_name": "Jane", "last_name": "Doe",
         *       "current_employer": "Goldman Sachs", "graduation_year": 2019,
         *       "birth_month": 6, "birth_day": 3}, ...].
         */
        get: operations["birthdays_dashboard_birthdays_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dashboard/event-participation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Event Participation
         * @description Per-event participation for the ~last 12 months (past/current events —
         *     these are what have "participation"). One row per event with its attendee
         *     count, aggregated in PostgreSQL (LEFT JOIN so an event with 0 attendees
         *     still appears), ordered chronologically and capped at 10 so it fits the
         *     dashboard panel.
         *
         *     Returns oldest→newest, e.g.
         *     [{"event_id": 12, "event_name": "Spring Mixer", "event_type": "Networking",
         *       "event_date": "2026-05-29", "participant_count": 34}, ...].
         */
        get: operations["event_participation_dashboard_event_participation_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dashboard/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Activity Feed
         * @description Paginated all-time interaction feed (newest first) — the full version
         *     of the dashboard's old recent-activity panel, now on its own page. Supports
         *     optional server-side filtering by free-text search, interaction type, and an
         *     inclusive date range; all filtering happens in PostgreSQL.
         *
         *     FERPA: this is a searchable feed of individual-alumni CRM interactions, so it
         *     is gated to full_access (view_only gets 403) and the search/disclosure is
         *     audited (actor + that a search happened, never the returned rows).
         */
        get: operations["activity_feed_dashboard_activity_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dashboard/data-quality": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Data Quality
         * @description The data-quality alert counts (same predicates as the summary KPIs),
         *     for the dedicated data-quality page.
         *
         *     Full-access only (matches the sidebar gate): view_only users get 403, like
         *     the cross-alumni Tasks list.
         */
        get: operations["data_quality_dashboard_data_quality_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dashboard/contacted-this-month": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Contacted This Month List
         * @description The alumni behind the "Contacted this month" KPI — one row per distinct
         *     alumnus contacted in the last 30 days, carrying their most recent
         *     interaction in the window.
         *
         *     Applies the same active-alumni filter as the KPI count
         *     (archived=false AND is_alumni=true) so archived / friend-of-program records
         *     never leak into the list and the row count reconciles with the tile (#179).
         *
         *     FERPA: exposes individual alumni + CRM interaction data, so it is gated to
         *     full_access (view_only gets 403) and the disclosure is audited; only the
         *     aggregate count KPI on /summary stays view-accessible.
         */
        get: operations["contacted_this_month_list_dashboard_contacted_this_month_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dashboard/follow-ups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Upcoming Follow Ups List
         * @description The open tasks behind the "Upcoming follow-ups" KPI (incomplete, due
         *     today or later), soonest due first — same predicate as the KPI count.
         *
         *     FERPA: exposes individual alumni + their assigned follow-up tasks, so it is
         *     gated to full_access (view_only gets 403) and the disclosure is audited; only
         *     the aggregate count KPI on /summary stays view-accessible.
         */
        get: operations["upcoming_follow_ups_list_dashboard_follow_ups_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Users
         * @description List provisioned users with their assigned roles (paginated).
         *
         *     Paginated (default 50, hard cap 200 — mirrors the audit endpoint) so a single
         *     request can't enumerate the entire user directory at once, and each call is
         *     audited (``list_users``) so reads of the user list leave a forensic trail.
         *     The ``total`` count lets the UI page through. The access itself is recorded
         *     (actor + applied limit/offset); the returned rows are NOT logged.
         */
        get: operations["list_users_admin_users_get"];
        put?: never;
        /**
         * Create User
         * @description Provision a brand-new login user. super_admin only.
         *
         *     Flow:
         *       1. Reject up front if a ``users`` row with that email already exists. The
         *          message is generic (anti-enumeration, consistent with the rest of the
         *          codebase) — a 409 either way.
         *       2. Generate a CSPRNG temp password and create the Supabase *auth* user over
         *          the Admin API (server-side, service-role key, ``email_confirm=True`` so
         *          the user can sign in immediately). A transport/non-2xx failure raises
         *          ServiceError (502) WITHOUT leaking the upstream response, and BEFORE we
         *          touch our DB — so a failed provision never leaves an orphaned row.
         *       3. Insert the ``users`` row (linked by ``auth_user_id``) and a
         *          ``user_roles`` row for the chosen role. If this DB write fails after the
         *          auth identity was created, the auth user is deleted (compensating
         *          action) so no orphaned identity with a known temp password is left.
         *       4. Audit the action (``create_user``; actor = the super_admin, entity = the
         *          new user; ``new_value`` = email). The password is NEVER logged, audited,
         *          or returned in any channel other than this one-time response body.
         *
         *     The temp password is returned ONCE for the super_admin to hand to the user;
         *     the user should change it on next login.
         */
        post: operations["create_user_admin_users_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/logins": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Logins
         * @description List recorded sign-ins, newest first (paginated). Engineer only.
         *
         *     Backs the Admin -> Logins tab. Rows come from ``login_events`` (written by
         *     POST /auth/login on each successful sign-in); the snapshotted email means a
         *     deleted user's past logins remain attributable. Paginated (default 50, hard
         *     cap 200 — mirrors the users/audit endpoints) so one request can't enumerate
         *     the whole history. Reading the log is itself audited (``read_login_log``;
         *     actor + applied limit/offset) — the returned rows are not logged.
         *
         *     Only logins WITH a captured IP are returned (so the tab is consistent — every
         *     row has IP + location). Logins recorded before IP capture, and local-dev
         *     sign-ins with no Vercel geo headers, have a null ``ip_address`` and are
         *     omitted; ``total`` reflects the filtered set so pagination stays correct.
         */
        get: operations["list_logins_admin_logins_get"];
        put?: never;
        post?: never;
        /**
         * Purge Logins
         * @description Delete ALL recorded sign-ins (the entire ``login_events`` history).
         *     Engineer only.
         *
         *     The irreversible counterpart to GET /admin/logins: it wipes the whole
         *     login-history table in one shot (e.g. to clear accumulated dev/test noise
         *     from the Admin -> Logins tab). Engineer-gated (RequireEngineer) like the
         *     listing. Since #199 stops auditing engineer actions, this purge is
         *     intentionally NOT written to the audit trail. Returns the row count removed.
         *
         *     SCOPE (security review, #199/#200): this deletes ONLY ``login_events``. It
         *     deliberately does NOT touch ``engineer_action_log`` -- that append-only table
         *     is the tamper-resistant record of engineer actions and has no purge path, so
         *     an engineer cannot use this endpoint (or any other) to erase their own trail.
         */
        delete: operations["purge_logins_admin_logins_delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/login-failures": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Login Failures
         * @description List recorded FAILED sign-in attempts, newest first (paginated). Engineer
         *     only.
         *
         *     Backs the Admin -> Login-failures tab. Rows come from ``login_failures``
         *     (written by POST /auth/login/record on each failure); the snapshotted email
         *     is the address that was ATTEMPTED, which may not belong to any account (a
         *     probe/typo). Engineer-gated (RequireEngineer) exactly like GET /admin/logins,
         *     and paginated (default 50, hard cap 200 — mirrors the logins/users/audit
         *     endpoints) so one request can't enumerate the whole log. Reading the log is
         *     itself audited (``read_login_failure_log``; actor + applied limit/offset) —
         *     the returned rows are not logged.
         *
         *     Unlike GET /admin/logins (which filters to rows WITH a captured IP), this
         *     returns ALL failures: an attempt with no IP (local dev, or a client that
         *     forwarded no context) is still a meaningful failure to surface, and dropping
         *     it would hide real activity from a security log.
         */
        get: operations["list_login_failures_admin_login_failures_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/login-attack-sources": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Login Attack Sources
         * @description Failed sign-ins rolled up per SOURCE IP. Engineer only.
         *
         *     ⚠️ OMITTING ``hours`` SUMMARISES EVERYTHING, and that is the console's
         *     default. It used to default to 24 and cap at a week, which made yesterday's
         *     incident disappear overnight — the morning after the first real campaigns the
         *     owner read the empty table as "the rows were deleted" rather than "the window
         *     moved". "Has anyone ever come at us" is the question this table answers, and
         *     it has no window. A caller that wants one can still pass ``hours``; the cap
         *     is a year, high enough not to be the thing that hides an incident.
         *
         *     Backs the attack table on the engineer Maintenance page — the screen the
         *     owner opens during an incident. GET /admin/login-failures answers "what
         *     attempts happened"; this answers "who is doing it", which is the question
         *     that matters when 750 rows scroll past. One row per source: where it appears
         *     to be, when it started and stopped, how many attempts, how many distinct
         *     addresses, and what shape the campaign is.
         *
         *     Read-only and side-effect free: it opens no incident, sends no alert, and
         *     never blocks anything. Engineer-gated (RequireEngineer) exactly like
         *     /login-failures and /logins, and the read is audited
         *     (``read_login_attack_sources``; actor + applied window/limit).
         *
         *     THE CLASSIFIER IS SHARED, ON PURPOSE. ``attack_type`` comes from
         *     ``login_abuse.classify_source``, which wraps the very ``is_abusive`` and
         *     ``classify`` the Slack alert renders. The table and the alert therefore
         *     cannot describe the same IP two different ways, and retuning a threshold
         *     moves both at once.
         *
         *     ⚠️ NO ATTEMPTED EMAIL ADDRESSES ARE RETURNED. Only ``distinct_emails``, the
         *     count. Those addresses are unverified strings typed by a stranger, some of
         *     them belong to real people, and a list of them is both the material the
         *     attacker was probing with and an enumeration oracle for anyone who reaches
         *     this response. The per-attempt detail, addresses included, stays where it
         *     already was: GET /admin/login-failures, behind the same engineer gate.
         *
         *     ⚠️ ``ip_address`` IS CLIENT-SUPPLIED. It is copied from ``login_failures``,
         *     which the Next.js login action populates from the incoming request's
         *     ``x-forwarded-for``. Anyone calling this API directly can put anything there,
         *     so a source here can be forged to implicate an innocent address or rotated
         *     per request to evade the grouping entirely. It is the only per-attacker
         *     identifier this data has, so it is used — but it is a LEAD, not a verdict.
         *     Verify against the edge's own logs before blocking on it. The console states
         *     this alongside the table.
         *
         *     Attempts with no captured IP are excluded (they cannot be attributed to a
         *     source, and one "unknown" bucket would sum unrelated people into a row that
         *     looks like a campaign) — they remain visible per-attempt on /login-failures.
         *
         *     ``hours`` is optional (unset = all history) and capped at a year; ``limit``
         *     defaults to 50 and is hard-capped at 200, mirroring the neighbouring log
         *     endpoints. The row cap is what bounds the RESPONSE now that the time range
         *     does not — and `login_failures` is an incident log that is purged on a
         *     retention schedule, not a traffic log, so "all history" is small by
         *     construction.
         */
        get: operations["list_login_attack_sources_admin_login_attack_sources_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Active Sessions
         * @description List every LIVE Supabase session, oldest first (paginated). Engineer only.
         *
         *     Backs the Admin -> Sessions tab. Rows come from ``auth.sessions`` joined to
         *     our ``users``/``roles`` tables, filtered to sessions that have not expired.
         *     Engineer-gated and paginated (default 50, hard cap 200) exactly like the
         *     logins / login-failures endpoints.
         *
         *     Reading the inventory is itself audited (``read_active_sessions``; actor +
         *     applied limit/offset) — the returned rows are not logged. As with every other
         *     engineer action, the audit layer reroutes an engineer's ``AuditLog`` to
         *     ``engineer_action_log`` (#199).
         *
         *     NOT rate-limited, on purpose: this is the read an engineer uses to DECIDE
         *     what to revoke, and throttling it would brake the recovery path rather than
         *     the destructive one (the same reasoning that leaves maintenance-mode DISABLE
         *     unthrottled).
         */
        get: operations["list_active_sessions_admin_sessions_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Revoke Active Session
         * @description Revoke ONE live session. Engineer only. Destructive and irreversible —
         *     the person is signed out and must sign in again.
         *
         *     Both halves, in one transaction (see app/services/auth_sessions.py):
         *       1. DELETE the ``auth.sessions`` row. ``auth.refresh_tokens`` cascades, so
         *          no new access token can ever be minted for that session.
         *       2. Stamp ``users.active_session_id`` with a ``revoked:<uuid4>`` sentinel
         *          when — and only when — that is needed to kill the OUTSTANDING access
         *          token: the session is the account's currently-honoured one, or the
         *          account has no claimed session at all (NULL fails open under #147). If
         *          the account has since claimed a DIFFERENT session, we do not stamp:
         *          #147 already rejects the revoked one, and stamping would sign the user
         *          out of the session they are legitimately using.
         *
         *     SELF-REVOCATION (the lockout question). Ending your own current session is a
         *     legitimate thing to want — "sign me out of this device" — so it is allowed,
         *     but never as a side effect: it requires an explicit ``confirm_self=true``,
         *     and without it the call is refused (409) with nothing changed. The flag is
         *     the deliberate act; the confirmation dialog in the console is the second.
         *
         *     It is NOT irrecoverable, and that is the point worth being explicit about.
         *     Unlike maintenance mode — where the switch that pauses the site could hide
         *     the switch that un-pauses it — nothing here touches the ability to sign in:
         *     the account is not locked, not deactivated, the password is unchanged, and
         *     ``POST /auth/login`` runs on the force-change-EXEMPT resolver, which does NOT
         *     enforce the single-session guard. So the very next sign-in re-claims
         *     ``active_session_id`` and clears the sentinel. The guard exists to prevent an
         *     ACCIDENT, not to prevent a lockout that cannot happen.
         *
         *     404 if the session no longer exists (already expired, already revoked, or the
         *     listing was stale) — deliberately not a silent success, so the console does
         *     not report ending access it did not end.
         */
        delete: operations["revoke_active_session_admin_sessions__session_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users/{user_id}/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Revoke User Sessions
         * @description Revoke EVERY live session for one user. Engineer only. Destructive and
         *     irreversible — the person is signed out on every device.
         *
         *     Same two halves as the single revoke, except the sentinel is ALWAYS stamped:
         *     ending every session on the account is exactly what was asked for, so there
         *     is no case where leaving an outstanding access token alive is correct. Runs
         *     even when the user currently has zero ``auth.sessions`` rows — stamping the
         *     sentinel still invalidates any access token already in flight, so "sign this
         *     person out" does the whole job rather than most of it.
         *
         *     SELF-REVOCATION: this necessarily includes the caller's own current session
         *     when they target themselves, so targeting your own account requires
         *     ``confirm_self=true`` — the same explicit act the single revoke requires,
         *     for the same reason (see ``revoke_active_session`` for why signing yourself
         *     out is recoverable and therefore permitted at all).
         *
         *     SCOPE: there is deliberately no "revoke everything, everyone" endpoint. The
         *     only mass sign-out in this app is maintenance mode, which is built to keep
         *     engineers signed in precisely so the operator cannot strand themselves; a
         *     second, unguarded fleet-wide revoke would reintroduce that risk for no
         *     benefit this screen needs. Per-user is the widest blast radius offered here.
         */
        delete: operations["revoke_user_sessions_admin_users__user_id__sessions_delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/login-ip-blocks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Login Ip Blocks
         * @description Automatic login blocks for this environment (#457). Engineer only.
         *
         *     The "see it" half of the requirement that an engineer can see and lift
         *     blocks; DELETE below is the "lift it" half. Active blocks come first, then —
         *     when ``active_only=false`` — recent history including lifted and lapsed ones,
         *     which is what makes "did this ever fire on us?" answerable.
         *
         *     Read-only and side-effect free apart from the read audit
         *     (``read_login_ip_blocks``), exactly like /login-attack-sources.
         *
         *     ⚠️ NO ATTEMPTED EMAIL ADDRESSES ARE RETURNED — only ``distinct_email_count``.
         *     Same rule and same reason as the attack table and the Slack alert: those
         *     addresses are unverified strings a stranger typed, some belong to real
         *     people, and a list of them is an enumeration oracle for anything that reaches
         *     this response.
         *
         *     ⚠️ ``ip_address`` IS CLIENT-SUPPLIED, forwarded from ``x-forwarded-for``. It
         *     is a LEAD, not a verdict, and the console states this alongside the table.
         *     Blocking on it is safe only because ``login_block`` refuses to block an
         *     address with a recent successful sign-in or one an engineer has signed in
         *     from — read that module before drawing conclusions from a row here.
         */
        get: operations["list_login_ip_blocks_admin_login_ip_blocks_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/login-ip-blocks/{block_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Lift Login Ip Block
         * @description Lift one automatic login block early (#457). Engineer only.
         *
         *     The manual override on a control that can refuse people. It exists because a
         *     block is a heuristic acting on a CLIENT-SUPPLIED address, and the person who
         *     can tell it got one wrong must be able to say so without waiting out the
         *     hour or editing the production database by hand.
         *
         *     A lifted source is not automatically re-blocked for
         *     ``login_block.LIFT_GRACE_SECONDS`` (24 hours). Without that grace the next
         *     failed login from the same address would re-open the block and this endpoint
         *     would be decorative — the false positive would outlive the fix.
         *
         *     404 if there is no ACTIVE block with that id (already lifted, or never
         *     existed), so a double-click is a clean 404 rather than a second lift that
         *     rewrites who lifted it.
         *
         *     Engineer-gated (RequireEngineer) like the neighbouring login endpoints, and
         *     audited (``lift_login_ip_block`` + the source address). Note the gate is on
         *     the ROLE the caller holds, not on where they are calling from: blocks are
         *     consulted only on the two unauthenticated pre-login routes, so an engineer
         *     signing in from a blocked address is unaffected and can reach this endpoint
         *     to clear it.
         */
        delete: operations["lift_login_ip_block_admin_login_ip_blocks__block_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/login-campaigns/{ip_address}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Login Campaign
         * @description Delete one CAMPAIGN — everything recorded for a single source IP. Engineer
         *     only.
         *
         *     Removes, for that address: its ``login_failures`` rows (the per-attempt log
         *     behind this page), its ``login_abuse_incidents`` row(s) (the detector's
         *     record of the campaign), and its ``login_ip_blocks`` row(s). One transaction,
         *     with the audit row, so the trail can never be missing for rows that are gone.
         *
         *     WHY IT EXISTS. Proving the automatic block (#457) actually refuses people on
         *     production meant driving real failed sign-ins at the real API — the only
         *     honest way to test a control that reads a Postgres row — which left synthetic
         *     rows in the login telemetry. Clearing them by hand meant a psql session
         *     against production, which is precisely what every other control on these
         *     screens exists to avoid. The unit is a SOURCE because that is the unit the
         *     console already thinks in: the attack table is one row per source and the
         *     block table is one row per source.
         *
         *     ⚠️ DELETING THE BLOCK ROW UN-BLOCKS THAT SOURCE. That is correct and
         *     intended — a finished campaign's block is exactly the thing you are cleaning
         *     up — but it is a real consequence, so ``blocks_deleted`` and
         *     ``active_blocks_deleted`` are both reported and the console states it before
         *     the engineer confirms. Note that this is NOT the lift control: DELETE
         *     /admin/login-ip-blocks/{id} is the reversible, recorded "this block was
         *     wrong", and it suppresses automatic re-blocking for 24 hours. Deleting the
         *     row drops that grace with it, so a source that is still misbehaving can be
         *     re-blocked by the very next failed sign-in.
         *
         *     ⚠️ NO ATTEMPTED EMAIL ADDRESSES ARE RETURNED — only counts. Same rule and
         *     same reason as /login-attack-sources and /login-ip-blocks: the addresses in
         *     the rows being deleted are unverified strings a stranger typed, some belong
         *     to real people, and a list of them is an enumeration oracle for anything that
         *     reaches this response. The service never selects the column at all.
         *
         *     Every count is what Postgres reported deleting (``RETURNING``), not an
         *     assumed success, and an address that matches nothing is a clean 200 of zeros
         *     rather than a 404: the call is idempotent, so a double-click or a retry is a
         *     harmless no-op, and zeros are how an engineer learns they mistyped the
         *     address. Scoped to the current ``environment`` wherever the table has that
         *     column, so a dev deployment can never reach a production row — see
         *     ``app/services/login_campaign.py`` for why ``login_failures`` is the one
         *     table without one.
         *
         *     Engineer-gated: the rate-limit dependency resolves the actor through
         *     ``require_engineer`` (the same shape POST /admin/alerts/test uses), so the
         *     role check and the budget are one dependency and the identity is
         *     server-trusted. Rate limited to ten per ten minutes — destructive, and there
         *     is no undo.
         *
         *     AUDITED, and that is the point of the route as much as the deletion is. The
         *     ``before_flush`` guard in app/models/audit.py reroutes an engineer's
         *     ``AuditLog`` into the append-only ``engineer_action_log``, which has no purge
         *     path and which only super_admin can read — so an engineer cannot use this
         *     endpoint to erase the record of having used it. The row carries the source
         *     address and every count, written whether or not anything matched.
         */
        delete: operations["delete_login_campaign_admin_login_campaigns__ip_address__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/alerts/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send Test Alert
         * @description Send one clearly-marked TEST alert to a channel. Engineer only.
         *
         *     Answers "is alerting actually wired up?" without breaking anything. Before
         *     this, the only way to prove the operational channel worked was to make the API
         *     fail three times over a minute -- a deliberate production outage to check a
         *     webhook. The security channel could at least be proved by simulating an
         *     attack, which is how the 2026-08-19 misrouting was found at all.
         *
         *     It uses the real renderer, the real fan-out and the real webhooks, and it
         *     touches NO incident state: nothing is opened, claimed or resolved, so a test
         *     can never suppress the alert for a real incident starting a second later.
         *
         *     The response reports each channel separately -- configured, and delivered --
         *     plus whether a security alert is currently falling back to the error channel
         *     because ``SLACK_SECURITY_WEBHOOK_URL`` is unset. That fallback is deliberate
         *     and documented, but it is invisible from inside Slack, which is exactly how it
         *     went unnoticed.
         *
         *     Rate limited to six an hour (engineer-gated on top): it is the one route whose
         *     whole job is to post to a third party.
         */
        post: operations["send_test_alert_admin_alerts_test_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/alert-templates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Alert Templates
         * @description The editable Slack alert wording, with defaults and previews. Engineer only.
         *
         *     The "see it" half of letting the owner write his own alerts; PUT below is the
         *     "change it" half and DELETE is the undo. Each row carries the built-in
         *     default alongside the current body, so the console can show what reset would
         *     restore and can mark a message as customised by comparing the two rather than
         *     by asking whether a row exists — which matters because the migration SEEDS the
         *     defaults, and a seeded row is not an edit.
         *
         *     Read UNCACHED, unlike the alerting path's read: the console must show what is
         *     stored right now, or an engineer saves an edit and appears to see it not take.
         *
         *     Engineer-gated (``RequireEngineer``) like the neighbouring alerting routes,
         *     and audited (``read_alert_templates``). Not rate limited — it is a read, and
         *     braking the screen someone uses to fix a bad template is the same
         *     lockout-shaped mistake as limiting the maintenance-mode disable route.
         */
        get: operations["list_alert_templates_admin_alert_templates_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/alert-templates/{template_key}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Update Alert Template
         * @description Rewrite one alert's wording. Engineer only.
         *
         *     422 with a message the engineer can act on if the body is empty, longer than
         *     ``alert_templates.MAX_BODY_CHARS``, contains a control or invisible character,
         *     names a placeholder this message does not have, or carries a brace that is not
         *     part of one. Those rules exist because a template that cannot render costs a
         *     real alert its wording, and the moment to find that out is while someone is
         *     typing — not while the site is down.
         *
         *     ⚠️ WHAT THIS CANNOT DO. It cannot make an alert say something the renderer
         *     does not already compute, and specifically it cannot reach an attempted email
         *     address: substitution resolves names against a dict the renderer built, so the
         *     reachable facts are exactly the ``placeholders`` list on the GET above. It also
         *     cannot silence an alert — a body that will not render is refused here, and a
         *     body that somehow gets stored anyway is discarded whole at render time in
         *     favour of the built-in default.
         *
         *     Engineer-gated through the rate limiter's own ``actor_guard`` (the same shape
         *     as POST /admin/alerts/test), rate limited to 30 per ten minutes, and audited
         *     (``update_alert_template``). The audit records WHICH message changed, not the
         *     prose — the wording itself is one SELECT away in the table, and an audit row
         *     is not the place to keep a copy of it.
         */
        put: operations["update_alert_template_admin_alert_templates__template_key__put"];
        post?: never;
        /**
         * Reset Alert Template
         * @description Put one alert's wording back to the built-in default. Engineer only.
         *
         *     The undo, and deliberately the CHEAP direction: it deletes the override row,
         *     after which the message says exactly what it said before anybody edited it.
         *
         *     404 if there was nothing stored, so a double-click is a clean "already the
         *     default" rather than a second delete that implies something changed.
         *
         *     NOT rate limited, on purpose and for the same reason the maintenance-mode
         *     *disable* route is not: this is the recovery path from wording that broke the
         *     message, and a limiter on the way back is itself the failure mode. The brake
         *     belongs on the direction that does the damage, which is the PUT above.
         */
        delete: operations["reset_alert_template_admin_alert_templates__template_key__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/alert-delivery": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Alert Delivery
         * @description Which channels an alert goes to right now (#458). Engineer only.
         *
         *     The "see it" half of the setting; PUT below is the "change it" half. Returns
         *     the mode, who last set it and when, plus whether each channel is configured
         *     at all.
         *
         *     ⚠️ ``email_configured`` IS NOT DECORATION. The console's job on this screen is
         *     to stop somebody reading "Slack only" as "we will be silent if Slack breaks".
         *     That promise -- the e-mail backstop still fires when a Slack post does not
         *     land -- is only TRUE if a mailbox is actually configured, and the screen
         *     cannot say so honestly without being told. Neither flag carries the webhook
         *     URL (a credential) or the recipient list (somebody's address); they are
         *     booleans.
         *
         *     UNCACHED, unlike the read on the alerting path: an engineer looking at this
         *     must see the true current value, not one up to a minute stale. It can
         *     therefore fail -- if the setting is unreadable this 500s and the console
         *     renders its load error, rather than quietly displaying the default as though
         *     it had been verified.
         *
         *     DELIBERATELY NOT AUDITED as a read. The neighbouring /login-ip-blocks and
         *     /login-attack-sources reads are audited because they return attack data about
         *     real sources; this returns one enum value carrying no PII, and it is fetched
         *     on every render of the Maintenance page. An audit row per page view would
         *     bury the writes below, which are the events worth having a trail of.
         */
        get: operations["get_alert_delivery_admin_alert_delivery_get"];
        /**
         * Set Alert Delivery
         * @description Choose whether alerts go to Slack only, or to Slack AND e-mail. Engineer only.
         *
         *     ``slack_only`` (the default) is what the API does today: Slack is the
         *     channel, and the e-mail goes out only when the Slack post did not land.
         *     ``slack_and_email`` sends both every time -- the behaviour before
         *     2026-08-19, kept because "I want a copy in the mailbox" is a legitimate
         *     preference and removing it left no way back.
         *
         *     A TABLE AND NOT AN ENV VAR, which is the whole reason this endpoint exists:
         *     the requirement was to change it without a redeploy. It also has to be a fact
         *     about the SERVICE -- on Vercel serverless a module-level variable dies with
         *     the invocation and the instances handling an outage share no memory -- so it
         *     is a row in ``alert_delivery_config``, following ``maintenance_mode``.
         *
         *     ⚠️ NEITHER MODE CAN PRODUCE SILENCE, and this endpoint cannot create one that
         *     does. There is no value meaning "Slack, and nothing if Slack breaks": in
         *     ``slack_only`` a failed, rejected or unconfigured Slack post still falls
         *     through to the e-mail. ``AlertDeliveryUpdate`` is a ``Literal`` so an unknown
         *     mode is a 422 before any query runs, a CHECK constraint makes it unstorable,
         *     and ``failure_alert.deliver_alert`` skips the e-mail on exactly one branch --
         *     the one reached when Slack actually landed.
         *
         *     Takes effect in this process immediately and everywhere else within the
         *     read cache's TTL (a minute). PUT rather than POST because it is idempotent:
         *     re-selecting the mode already in force is a no-op that only re-stamps who
         *     confirmed it and when.
         *
         *     Audited as ``set_alert_delivery_mode`` with the old and new values. As with
         *     every engineer action the write is rerouted from ``audit_logs`` to
         *     ``engineer_action_log`` by the ``before_flush`` guard (#199); nothing here
         *     writes that table directly.
         */
        put: operations["set_alert_delivery_admin_alert_delivery_put"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/opportunity-link-digest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Opportunity Link Digest
         * @description Who gets the daily job-posting digest (#567). Engineer only.
         *
         *     The staff addresses that receive one e-mail at about 6pm Mountain on days
         *     alumni submitted job or internship links through the survey. An empty list
         *     means no digest, and the per-posting alert to the engineer channels (#771)
         *     is what fires instead.
         *
         *     ``email_configured`` says whether the API can send mail at all. When it is
         *     false the digest cannot go out, so the per-posting alert stays on even with
         *     recipients set, and the console says so rather than showing a list that
         *     looks live.
         *
         *     UNCACHED and allowed to fail, like ``GET /admin/alert-delivery``: an
         *     unreadable setting renders the console's load error rather than an empty
         *     list that looks verified. Not audited as a read, for the same reason that
         *     one is not -- it is fetched on every render of the Maintenance page.
         */
        get: operations["get_opportunity_link_digest_admin_opportunity_link_digest_get"];
        /**
         * Set Opportunity Link Digest
         * @description Replace the digest's recipient list. Engineer only.
         *
         *     The body is the WHOLE list (PUT: idempotent, and the console always holds
         *     the full list it is showing). Each address is shape-checked, lowercased and
         *     deduped, and there are at most ten -- every address is one e-mail out of the
         *     survey's daily Resend budget. A bad list is a 422 before any query runs.
         *
         *     A table and not an env var because the owner asked to manage the list from
         *     the console. Takes effect on the submission path within the read cache's TTL
         *     (a minute); the cron reads it fresh.
         *
         *     Switching the digest ON (empty list to non-empty) starts its watermark now,
         *     so postings already announced one by one are not reported again.
         *
         *     Audited as ``set_opportunity_link_digest_recipients`` with the old and new
         *     lists, rerouted to ``engineer_action_log`` for an engineer actor by the
         *     ``before_flush`` guard (#199); nothing here writes that table directly.
         */
        put: operations["set_opportunity_link_digest_admin_opportunity_link_digest_put"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/engineer-actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Engineer Actions
         * @description List recorded engineer actions, newest first (paginated). super_admin only.
         *
         *     Reads the append-only ``engineer_action_log`` -- the tamper-resistant oversight
         *     trail of engineer actions (#199/#200). ROLE-gated to ``super_admin`` and
         *     explicitly denied to the ``engineer`` (see require_super_admin_role_strict), so
         *     the audited party can neither read nor disable it; there is no delete/purge
         *     route for this table at all. Paginated (default 50, hard cap 200 -- mirrors the
         *     users/logins/audit endpoints) so one request can't enumerate the whole log.
         *
         *     Reading the log is itself audited (``read_engineer_action_log``; actor +
         *     applied limit/offset) -- the returned rows are not logged.
         */
        get: operations["list_engineer_actions_admin_engineer_actions_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users/{user_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete User
         * @description Permanently delete a user — both the ``users`` row and the Supabase auth
         *     identity. super_admin and engineer only (engineer satisfies the guard).
         *
         *     This is the irreversible counterpart to deactivation: use PATCH
         *     ``/users/{id}`` (``active=false``) to suspend access reversibly; use this to
         *     remove the account entirely (e.g. a wrong/duplicate provision).
         *
         *     Integrity is handled by the schema's foreign keys, NOT by cascading our own
         *     deletes: ``user_roles`` is ``ON DELETE CASCADE`` (role grants are removed
         *     with the user), and every other reference — audit logs, interactions, tasks,
         *     events, attachments, import batches — is ``ON DELETE SET NULL``. So the
         *     FERPA audit trail and all alumni-side history are preserved; only the actor
         *     pointer on those rows becomes null.
         *
         *     Guards (mirroring remove_role):
         *       * You cannot delete your own account.
         *       * Privilege ceiling (#178): an actor may only delete a user whose highest
         *         role is at or below the actor's own highest tier (ranked via
         *         ROLE_ORDER) — so only an engineer may delete an engineer, and only
         *         super_admin/engineer may delete a super_admin.
         *       * Last-holder guard: you cannot delete the final holder of a top role when
         *         that would lock administration out of the system. The last ENGINEER is
         *         always protected (the engineer holds unique vocab/database powers no
         *         other role can). The last SUPER_ADMIN is protected only when NO engineer
         *         remains — the engineer tier is a superset of super_admin (engineer ⊇
         *         super_admin), so as long as an engineer exists, user administration is
         *         still available and the sole super_admin CAN be deleted (notably, an
         *         engineer deleting it).
         *
         *     Order of operations: the DB row (plus a ``delete_user`` audit entry,
         *     attributed to the actor and recording the deleted user's email) is committed
         *     FIRST, then the Supabase auth identity is best-effort deleted. If that last
         *     step fails the account is already gone from the app (the auth layer requires
         *     a matching ``users`` row), so we log the orphaned auth UUID for manual
         *     reconciliation rather than failing the request.
         */
        delete: operations["delete_user_admin_users__user_id__delete"];
        options?: never;
        head?: never;
        /**
         * Set User Active
         * @description Deactivate or reactivate an existing user. super_admin only.
         *
         *     Deactivation is the REVERSIBLE way to remove access: once ``active`` is false
         *     the auth dependency rejects every authenticated request from that user, but
         *     the row/roles/history are kept and access can be restored later. (Permanent
         *     removal is the separate DELETE ``/users/{id}`` endpoint.) A super_admin cannot
         *     deactivate their own account — that could lock administration out of the
         *     system. Every change is audited; a no-op (already in the requested state) is
         *     idempotent and not re-audited.
         */
        patch: operations["set_user_active_admin_users__user_id__patch"];
        trace?: never;
    };
    "/admin/users/{user_id}/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Assign Role
         * @description Grant a role to an existing user (idempotent). super_admin and up.
         *
         *     Rate-limited per actor (best-effort, in-process) to brake bulk privilege
         *     changes. Privilege ceiling (#178): an actor may only grant a role at or
         *     below their own highest tier (ranked via ROLE_ORDER). So only an
         *     ``engineer`` may grant ``engineer``, and only ``super_admin``/``engineer``
         *     may grant ``super_admin`` — a lower role that was delegated ``USER_ADMIN``
         *     still cannot mint an account that outranks it.
         */
        post: operations["assign_role_admin_users__user_id__roles_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users/{user_id}/roles/{role_name}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove Role
         * @description Revoke a role from an existing user (idempotent). super_admin and up.
         *
         *     Privilege ceiling (symmetric with assign_role, #178): an actor may only
         *     remove a role at or below their own highest tier (ranked via ROLE_ORDER).
         *     So only an ``engineer`` may remove ``engineer``, and only
         *     ``super_admin``/``engineer`` may remove ``super_admin`` — a lower role that
         *     was delegated ``USER_ADMIN`` cannot strip a role that outranks it.
         *
         *     Guards against an admin removing their OWN top role (super_admin or
         *     engineer), which would lock user administration (or, for engineer, vocab /
         *     database administration) out of the system if they were the last holder.
         */
        delete: operations["remove_role_admin_users__user_id__roles__role_name__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users/{user_id}/reset-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reset Password
         * @description Set a strong one-time temporary password on a user. super_admin only.
         *
         *     Flow:
         *       1. Load the target user and resolve its Supabase auth identity
         *          (``users.auth_user_id``).
         *       2. Generate a CSPRNG temp password and set it on the Supabase auth user via
         *          the Admin API (server-side, service-role key). A non-2xx / transport
         *          failure raises ServiceError (502) WITHOUT leaking the upstream response.
         *       3. On success, clear any hard lock (``locked_at`` / ``locked_reason``) and
         *          delete the rolling ``login_attempts`` row for that email, so the user can
         *          log in again immediately.
         *       4. Audit the action (``reset_password``; actor = the super_admin, entity =
         *          target user). The password is NEVER logged, audited, or returned in any
         *          channel other than this one-time response body.
         *
         *     The temp password is returned ONCE in the response for the super_admin to
         *     hand to the user; the user should change it on next login.
         */
        post: operations["reset_password_admin_users__user_id__reset_password_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/users/{user_id}/name": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update User Name
         * @description Edit a user's first/last name. super_admin only.
         *
         *     Only fields present in the body are applied (``exclude_unset``); each field
         *     that actually changes is audited separately (``update_user``; ``field_name``
         *     = ``first_name``/``last_name``; old + new value). A no-op (same value, or no
         *     fields sent) is idempotent and not audited. 404 if the user doesn't exist.
         */
        patch: operations["update_user_name_admin_users__user_id__name_patch"];
        trace?: never;
    };
    "/engineer/permissions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Permissions
         * @description Return the full permission matrix (engineer-only).
         */
        get: operations["get_permissions_engineer_permissions_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Toggle Permission
         * @description Grant or revoke one capability for one role (engineer-only, audited).
         *
         *     Rejects (422) toggling the engineer role (its grants are fixed) or a
         *     non-assignable capability (the ``engineer`` console capability can never be
         *     handed to another role). 404 if the role doesn't exist.
         */
        patch: operations["toggle_permission_engineer_permissions_patch"];
        trace?: never;
    };
    "/engineer/preview-log": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Log Preview
         * @description Record that the engineer entered preview-as-role mode for a role (#165).
         *
         *     Preview-as-role is a read-only frontend affordance — it never grants the
         *     engineer access to anything they couldn't already reach — but entering it is
         *     audited so the trail shows when the engineer was viewing the app as another
         *     role. 422 if the role is unknown.
         */
        post: operations["log_preview_engineer_preview_log_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/role-capabilities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Role Capabilities
         * @description Read-only permission matrix for the role-capabilities table (#163).
         *
         *     Same data as the engineer editor but behind the user-admin gate (engineer +
         *     super_admin), so a super_admin can SEE what each role can do without being
         *     able to change it. The table renders the non-engineer roles.
         */
        get: operations["get_role_capabilities_admin_role_capabilities_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Events */
        get: operations["list_events_events_get"];
        put?: never;
        /**
         * Create Event
         * @description Create an event (``events.create``). Stamps the acting user and audits the
         *     write (entity_type "event", action "create").
         *
         *     Gated on the editable ``events.create`` capability (#378), seeded to the same
         *     roles that previously held ``alumni.full``. Note that PATCH/DELETE and the
         *     attendee-roster routes below deliberately stay on ``alumni.full`` — this
         *     issue scoped the new toggles to authoring (create + bulk upload), and
         *     silently widening who can edit or delete existing events would be a
         *     different, unreviewed permission change.
         */
        post: operations["create_event_events_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Event Options
         * @description Distinct, sorted, non-null event types for the filter menu (view access).
         */
        get: operations["event_options_events_options_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/import/template": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Events Import Template
         * @description Download the events bulk-import CSV template (``events.import``): the exact
         *     columns plus a few example rows (two attendees share one event to show how
         *     rows group into a single event).
         */
        get: operations["events_import_template_events_import_template_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/attendees/match/template": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Attendee Match Template
         * @description Download a STARTING-POINT conference-attendee CSV (#612, full_access).
         *
         *     Only a starting point: unlike every other importer here, the attendee
         *     matcher does not require these columns. It aliases the header spellings a
         *     conference registration export actually uses (Email / E-mail Address /
         *     Company / Employer / Organization / Job Title ...) and IGNORES anything it
         *     doesn't recognise, so a raw registration export can be uploaded untouched.
         *
         *     Declared before the ``/{event_id}`` routes so the literal path wins.
         */
        get: operations["attendee_match_template_events_attendees_match_template_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/attendees/sheet/template": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Attendee Sheet Template
         * @description Download the attendee SPREADSHEET template (api#693): Fname, Lname,
         *     Company, Role, Email, Focus, UG, UG YR, LinkedIn, Grad, GradYR, Net ID, with
         *     one Finance alum and one friend as examples. Net ID may be left blank and
         *     extra columns are ignored. Declared before ``/{event_id}`` so the literal
         *     path wins.
         */
        get: operations["attendee_sheet_template_events_attendees_sheet_template_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/import/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview Import Events
         * @description Dry-run a single-event attendee CSV import (``events.import``, NO writes).
         *
         *     The event's identity (title/date/type/…) comes from the wizard as form
         *     fields; the CSV is the attendee roster. Resolves attendees by Net ID and
         *     flags unmatched/duplicate attendees, a bad date, and a pre-existing event. A
         *     bad header set surfaces as ``columns_ok: false`` with ``header_errors``.
         */
        post: operations["preview_import_events_events_import_preview_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Import Events Commit
         * @description Commit a single-event attendee CSV import (``events.import``). Re-evaluates and,
         *     if the event identity is valid and new, inserts the event + its matched
         *     attendees in one transaction (audit logging fires for the event and each
         *     attendee); unmatched attendees are skipped and reported. A bad header set
         *     imports nothing.
         */
        post: operations["import_events_commit_events_import_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{event_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Event */
        get: operations["get_event_events__event_id__get"];
        put?: never;
        post?: never;
        /**
         * Delete Event
         * @description Delete an event (full_access). Cascades to its attendance rows (and any
         *     attached notes) via the FK ``ON DELETE CASCADE``. 404 if the event is
         *     unknown. Audits the write (entity_type "event", action "delete").
         */
        delete: operations["delete_event_events__event_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Event
         * @description Partially update an event (full_access). Only the fields present in the
         *     request body are applied; each changed field is audited with its old/new
         *     value (entity_type "event", action "update"). 404 if the event is unknown.
         */
        patch: operations["update_event_events__event_id__patch"];
        trace?: never;
    };
    "/events/{event_id}/attendees": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Event Attendees
         * @description Alumni who attended an event (view-access read). 404 if the event is
         *     unknown so callers can distinguish "no attendees" from "no such event".
         *
         *     ``notes`` echoes the per-attendance ``attendance_notes`` (#181) so the notes
         *     the bulk importer writes are actually readable on the roster.
         *
         *     ARCHIVED attendees are left off below full_access (#591), as on the alumni
         *     list — the roster must not be a way to read records removed from the
         *     directory. full_access and up still see them.
         */
        get: operations["list_event_attendees_events__event_id__attendees_get"];
        put?: never;
        /**
         * Add Event Attendee
         * @description Add an alumni to an event's attendance (full_access). 404 if the event or
         *     alumni is unknown; 409 if the (event, alumni) pair already exists. Audits the
         *     write (entity_type "event", action "add_attendee", entity_id event_id,
         *     new_value the alumni id/name).
         *
         *     Note: this is the event-roster management surface and stays on
         *     ``events.manage`` on purpose. Recording attendance from an alumnus's PROFILE
         *     (``POST /alumni/{id}/events``) is profile data-entry and is intentionally
         *     open to ``student`` via ``RequireAlumniEdit`` — a deliberate split, not an
         *     oversight. Students manage attendance per-alumnus, not from the event roster.
         */
        post: operations["add_event_attendee_events__event_id__attendees_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{event_id}/attendees/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Event Attendees
         * @description Download an event's attendee list as CSV — columns **Name, Alumni/Friend,
         *     Email, Net ID** (#219; the Alumni/Friend column and alumni-then-friends
         *     order are api#694). Gated at ``full_access`` (a rung above the view-only attendee list)
         *     because bulk contact details — alumni PII — leave the system here, and audited
         *     as a disclosure (action ``export_event_attendees``, row count only, never the
         *     data itself). 404 if the event is unknown.
         *
         *     Email is the alumnus's personal email, falling back to the work email. It is
         *     left BLANK for anyone deceased or marked Do Not Contact (the Outreach lists'
         *     rule); they stay on the list because they did attend. Rows
         *     list every alumnus first, then every friend, each group ordered by name.
         *
         *     A non-editor holding the assignable ``alumni.export`` gets **Name,
         *     Alumni/Friend, Email** only: Net ID is nulled on every read they make
         *     (VIEW_ONLY_HIDDEN_FIELDS), so
         *     the column is dropped rather than the export refused.
         *
         *     Archived attendees are left out below full_access, matching the on-screen
         *     roster (#591).
         */
        get: operations["export_event_attendees_events__event_id__attendees_export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{event_id}/attendees/{alumni_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove Event Attendee
         * @description Remove an alumni from an event's attendance (full_access). 404 if no such
         *     attendance row exists. Audits the write (entity_type "event", action
         *     "remove_attendee", entity_id event_id, old_value the alumni id).
         */
        delete: operations["remove_event_attendee_events__event_id__attendees__alumni_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{event_id}/attendees/match/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview Attendee Match
         * @description Propose matches for a conference attendee list (full_access, NO writes).
         *
         *     Matching precedence, per row:
         *       0. **Net ID** (#537), when the file gives one - exact after strip +
         *          lower-case. A lone, uncontradicted hit is ``auto_confirmed``: apply it
         *          through ``/approve`` with its ``net_id`` and no human click. If the
         *          email or name instead points at a DIFFERENT record the row is
         *          ``ambiguous`` with both listed. A Net ID we do not know falls through
         *          to the tiers below as a PROPOSAL, with the reason on the row.
         *       1. **Email**, when the file gives one - an exact, case-insensitive hit on
         *          the alumnus's personal OR work email. Treated as high confidence, and
         *          when an email hit exists the name-only candidates for that row are
         *          dropped (Jake, 2026-08-04).
         *       2. **Name**, otherwise - surname against ``last_name`` AND ``birth_name``
         *          (the maiden-name column), given name against ``first_name`` /
         *          ``preferred_first_name`` / ``middle_name`` through a nickname table.
         *       3. **Given name + employer**, as the safety net for an alumna whose
         *          married surname this database has never seen.
         *
         *     Company corroborates (raising confidence) and never keys or rejects.
         *     Rows with several plausible records come back ``ambiguous`` with EVERY
         *     candidate listed - the top-scoring one is never silently chosen. 404 if the
         *     event is unknown.
         *
         *     Audited as a disclosure preview: row counts only, never the data.
         */
        post: operations["preview_attendee_match_events__event_id__attendees_match_preview_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{event_id}/attendees/match/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Approve Attendee Matches
         * @description Record attendance for approved matches (full_access).
         *
         *     Approving a match marks that person as attending THIS event and changes
         *     nothing else on the alumnus (Jake, 2026-08-04). Every ``alumni_id`` is
         *     re-validated server-side (must exist and not be archived) - the client's
         *     proposal is never trusted.
         *
         *     An ``auto_confirmed`` Net ID row from the preview (#537) is applied through
         *     this same call with its ``net_id`` set: the server re-verifies that the
         *     record's Net ID equals it before writing (``net_id_mismatch`` otherwise,
         *     nothing written) and the audit entry records a Net ID match rather than a
         *     human approval. There is still no confidence threshold here.
         *
         *     **Idempotent per (event, alumni):** an alumnus already on the roster is
         *     reported ``already_attending`` and skipped, so re-running the same file
         *     never double-adds. 404 if the event is unknown.
         */
        post: operations["approve_attendee_matches_events__event_id__attendees_match_approve_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{event_id}/attendees/match/friends": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Attendee Friends
         * @description Create "friend of the program" records for chosen no-match rows
         *     (full_access) and attach each to this event.
         *
         *     ``rows`` is a comma-separated list of the 1-based spreadsheet row numbers the
         *     reviewer chose. The SAME file is re-posted and re-parsed server-side rather
         *     than trusting a client-built payload - the same defence-in-depth stance the
         *     alumni importer takes.
         *
         *     Each friend carries **everything in the file that maps to an existing DB
         *     column** (Jake, 2026-08-04): the row is mapped through the alumni importer's
         *     own column mapping with ``is_alumni = false`` and written through the shared
         *     ``create_alumni`` path, so cleaning, duplicate detection and audit logging
         *     fire exactly as for a manual create. Columns that map to nothing are
         *     ignored, never an error. 404 if the event is unknown.
         *
         *     Identity (#538, ``services.friend_identity``): before a row is created it
         *     is resolved against EVERY friend in the table -- by email when the row has
         *     one, by name + employer otherwise -- and an existing friend is attached to
         *     this event as ``reused`` rather than duplicated. A row whose email belongs
         *     to a real alumnus is refused as ``existing_alumnus`` (match it instead).
         *     Every created / reused item carries the visible ``friend_id``.
         */
        post: operations["create_attendee_friends_events__event_id__attendees_match_friends_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{event_id}/attendees/sheet/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview Attendee Sheet
         * @description Confirm-screen report for an attendee spreadsheet (NO alumni or
         *     attendance writes). Same 4 MB / 2,000-row limits as the conference matcher.
         *     Audited as a disclosure: row counts plus the ids of every record surfaced
         *     as a candidate, never the file's contents. 404 if the event is unknown.
         *     10 calls per user per 10 minutes (``ATTENDEE_SHEET_PREVIEW_LIMITER``).
         */
        post: operations["preview_attendee_sheet_events__event_id__attendees_sheet_preview_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{event_id}/attendees/sheet/commit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Commit Attendee Sheet
         * @description Save the confirmed spreadsheet rows (api#693).
         *
         *     Each row carries the reviewer's choice:
         *
         *     * ``match`` + ``alumni_id`` — record attendance for that record (re-checked:
         *       must exist and not be archived; ``not_found`` otherwise).
         *     * ``new_alumni`` / ``new_friend`` — create the record from the row's name,
         *       Net ID, LinkedIn, years, email, company and role through the shared
         *       ``create_alumni`` path (cleaning, duplicate blocking and audit logging
         *       fire exactly as for a manual create), then record attendance.
         *     * ``skip`` — nothing.
         *
         *     Idempotent per (event, record): someone already on the roster is reported
         *     ``already_attending``. One transaction, with a savepoint per new record so
         *     a refused row never takes the rest down. At most
         *     ``MAX_NEW_RECORDS_PER_COMMIT`` new records per call, and 10 calls per user
         *     per 10 minutes (``ATTENDEE_SHEET_COMMIT_LIMITER``). 404 if the event is
         *     unknown.
         */
        post: operations["commit_attendee_sheet_events__event_id__attendees_sheet_commit_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/conference-import/alumni/template": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Conference Alumni Template
         * @description The Conference template: exactly Net ID, First name, Last name,
         *     Conference (the year goes inside the conference name).
         */
        get: operations["conference_alumni_template_conference_import_alumni_template_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/conference-import/alumni/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview Conference Alumni
         * @description Dry run (NO writes): groups rows by Conference, matches each Net ID, and
         *     flags name mismatches, unknown Net IDs, people already attending and
         *     repeated rows.
         */
        post: operations["preview_conference_alumni_conference_import_alumni_preview_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/conference-import/alumni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Commit Conference Alumni
         * @description Write the import: creates each missing conference event and adds every
         *     ``ready`` row as an attendee. A ``name_mismatch`` row is SKIPPED
         *     (``skipped_name_mismatch``) unless its 1-based row number is listed in
         *     ``apply_anyway_rows`` (comma-separated) — the preview's "Apply anyway"
         *     tick. The mismatch is recomputed here; the field can only override.
         */
        post: operations["commit_conference_alumni_conference_import_alumni_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/conference-import/friends/template": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Conference Friends Template
         * @description Every friend column plus Conference. Required per row: first name, last
         *     name, one of email / phone / LinkedIn, and Conference.
         */
        get: operations["conference_friends_template_conference_import_friends_template_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/conference-import/friends/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview Conference Friends
         * @description Dry run (NO writes): rejects rows missing a name, a contact method or a
         *     Conference; matches existing friends on full name + email or phone.
         */
        post: operations["preview_conference_friends_conference_import_friends_preview_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/conference-import/friends": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Commit Conference Friends
         * @description Create or match each friend and add them to their conference event
         *     (created if missing). Rejected rows are reported, never written.
         */
        post: operations["commit_conference_friends_conference_import_friends_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/nettreks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Nettreks Summary
         * @description Every NetTrek report with its count, in landing-page order: the
         *     areas (each with a Hosts and an Area Alumni report), then Other (Hosts
         *     only; ``area_alumni`` is null).
         */
        get: operations["nettreks_summary_nettreks_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/nettreks/{area}/{kind}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Nettreks Report
         * @description One report's people, paginated: sorted by last name, or by ``sort`` and
         *     ``dir`` with blanks last, and narrowed by the ``f_*`` filters. ``total`` and
         *     ``filter_options`` follow the filters. 404 for Other's Area Alumni (it has
         *     none). Gender is null for a caller who cannot edit alumni, and
         *     ``sort=gender`` and ``f_gender`` are ignored for them. Audited as ``view`` on
         *     ``nettrek_report`` (who looked at which report, with any filters — never the
         *     rows).
         */
        get: operations["nettreks_report_nettreks__area___kind__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/nettreks/{area}/{kind}/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Nettreks Report Export
         * @description The report as a CSV download: the whole report, or as the page's ``sort``,
         *     ``dir`` and ``f_*`` params order and narrow it, columns in the issue's order: First
         *     Name, Middle Name, Last Name, Company, Industry, Secondary Industry, Company
         *     City, Company State, Permanent Email, Work Email, Phone, LinkedIn URL,
         *     Gender, Graduation Year. Formula-injection-safe. Audit-logged as ``export_nettrek_report``, with
         *     any filters, and counted against the global export budget. 404 for Other's
         *     Area Alumni. Returns ``text/csv`` as ``<area>_nettrek_hosts_<YYYY-MM-DD>.csv``
         *     or ``<area>_area_alumni_<YYYY-MM-DD>.csv``, with ``_filtered`` before the date
         *     when filters narrowed it.
         */
        get: operations["nettreks_report_export_nettreks__area___kind__export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/outreach/{group}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Outreach Summary
         * @description One Outreach landing page: its lists, each with a count. Alumni Mentors
         *     has one ``industry`` link per industry with a mentor (most first, the
         *     industry in ``industry``), then ``no_industry`` if anyone is in it, then
         *     ``women``. Case Competition Hosts and Event Help have ``all`` first, then
         *     one ``industry`` link for EVERY dashboard finance industry, zeros
         *     included, most first.
         */
        get: operations["outreach_summary_outreach__group__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/outreach/{group}/{key}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Outreach List
         * @description One list's people, paginated — the NetTrek report rows, sorted by last
         *     name, or by ``sort`` and ``dir`` with blanks last, and narrowed by the ``f_*``
         *     filters. ``total`` and ``filter_options`` follow the filters. 404 for a list
         *     the group does not have, an ``industry`` list without ``industry``,
         *     ``industry`` on any other list, or (Case Competition Hosts, Event Help) an
         *     ``industry`` that is not a dashboard finance industry. Gender is null for a
         *     caller who cannot edit alumni, and ``sort=gender`` and ``f_gender`` are
         *     ignored for them. Audited as ``view`` on ``outreach_list``.
         */
        get: operations["outreach_list_outreach__group___key__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/outreach/{group}/{key}/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Outreach List Export
         * @description The list as a CSV download, in the NetTrek reports' columns: the whole
         *     list, or as the page's ``sort``, ``dir`` and ``f_*`` params order and narrow
         *     it. Formula-injection-safe. Audit-logged as ``export_outreach_list``, with
         *     any filters, and counted against the global export budget. Same 404s as the
         *     list. Returns ``text/csv`` as
         *     ``<group>_<key>[_<industry>][_filtered]_<YYYY-MM-DD>.csv``.
         */
        get: operations["outreach_list_export_outreach__group___key__export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/donations/donors": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Donors
         * @description List donors with per-year and lifetime roll-ups (full_access+, paginated).
         *
         *     Everyone sees who gave and in which years; ``lifetime_total`` and each
         *     ``per_year.total`` are non-null only for amount-viewers (full_access+).
         *
         *     Returns a ``{items, total, limit, offset}`` envelope. The ranking, LIMIT, and
         *     OFFSET are pushed into PostgreSQL; only the page's per-year breakdown is then
         *     aggregated (``WHERE alumni_id IN (<page ids>)``), so the endpoint is bounded
         *     regardless of donor count. Amount-viewers see the biggest givers first;
         *     others get a stable name sort (the lifetime ranking is amount-gated too).
         *
         *     ARCHIVED donors are listed only for full_access and up (#591), as on the
         *     alumni list; ``donations.view`` is assignable, so a lower role granted it
         *     gets the active donors only. The read is audit-logged (``view_donors``).
         */
        get: operations["list_donors_donations_donors_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/donations/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Donations Summary
         * @description Fund totals (full_access+). Donor / donation COUNTS are public; the dollar
         *     ``total_raised`` and each ``per_year.total`` are gated to amount-viewers.
         */
        get: operations["donations_summary_donations_summary_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/donations/alumni/{alumni_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Alumni Donations
         * @description A single donor's donation history (full_access+). 404 if the alumnus is
         *     unknown — or archived, below full_access (#591). Each entry's ``amount`` and
         *     ``notes`` are gated to amount-viewers. Audit-logged (``view_donations``).
         */
        get: operations["list_alumni_donations_donations_alumni__alumni_id__get"];
        put?: never;
        /**
         * Add Donation
         * @description Add a donation to an alumnus (donations.manage). 404 if the alumnus is
         *     unknown or archived. Audits the write (entity_type "donation", action
         *     "create").
         */
        post: operations["add_donation_donations_alumni__alumni_id__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/donations/{donation_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Donation
         * @description Delete a donation (donations.manage tier: super_admin / engineer). 404 if
         *     unknown. Audits the write (entity_type "donation", action "delete") with the
         *     actor's user id — the DB trigger snapshots the actor email for the FERPA
         *     trail. Returns 204.
         *
         *     Gated to the ``donations.manage`` tier (super_admin / engineer), matching the
         *     other donation writes (add / update). Tightened back from the temporary
         *     ``alumni.full`` gate so full_access can no longer delete donations.
         */
        delete: operations["delete_donation_donations__donation_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Donation
         * @description Partially update a donation (donations.manage). Only fields present in the
         *     body are applied; each change is audited. 404 if the donation is unknown.
         */
        patch: operations["update_donation_donations__donation_id__patch"];
        trace?: never;
    };
    "/donations/import/template": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Donations Import Template
         * @description Download the donations bulk-import CSV template (donations.manage): columns
         *     Net ID, Name, Month, Year, Amount plus a couple of example rows.
         */
        get: operations["donations_import_template_donations_import_template_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/donations/import/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview Import Donations
         * @description Dry-run a donations bulk CSV import (donations.manage, NO writes). Matches
         *     donors by Net ID and flags unmatched Net IDs, bad month/year, and non-numeric
         *     amounts. A bad header set surfaces as ``columns_ok: false``.
         */
        post: operations["preview_import_donations_donations_import_preview_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/donations/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Import Donations Commit
         * @description Commit a donations bulk CSV import (donations.manage). Re-evaluates and inserts
         *     every importable donation in one transaction (audited per row); rejected rows
         *     are skipped and reported. A bad header set imports nothing.
         */
        post: operations["import_donations_commit_donations_import_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/audit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Audit
         * @description Most recent audit events, newest first, with optional server-side
         *     filtering by action type, entity type, acting-user email, and date range.
         *     Paginated (offset + total) so forensic review can reach past the first
         *     page — without it, events older than one page were invisible and could be
         *     buried by flooding the log. All filtering happens in PostgreSQL.
         */
        get: operations["list_audit_audit_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/audit/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Audit Options
         * @description Distinct, sorted, non-null action and entity types for the filter menu
         *     (super admin only — the audit trail's old/new values can contain alumni
         *     PII). Two small queries against ``audit_logs`` — the backend still accepts
         *     any value, so the toolbar always offers an "Any" default too.
         */
        get: operations["audit_options_audit_options_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Summary
         * @description Analytics cards + the available filter options.
         */
        get: operations["summary_geography_summary_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/states": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * States
         * @description Per-state alumni counts for the choropleth map and Top States ranking.
         */
        get: operations["states_geography_states_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/counties": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Counties
         * @description Per-county alumni counts (5-digit FIPS) for the national county choropleth.
         *
         *     Aggregate counts only (no PII), so view-accessible like ``/states``.
         */
        get: operations["counties_geography_counties_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/countries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Countries
         * @description Per-country alumni counts (international) for the world-map view.
         *
         *     Aggregate counts only (no PII), so view-accessible like ``/states``.
         */
        get: operations["countries_geography_countries_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/countries/{country}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Country Detail
         * @description Country drill-down: count + top employers / industries + grad-year
         *     histogram (aggregate only, so view-accessible like ``/states/{state}``).
         */
        get: operations["country_detail_geography_countries__country__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/countries/{country}/alumni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Country Alumni
         * @description Paginated, sortable alumni list for one country (world-view drill-down).
         *
         *     FERPA: this lists the individual alumni behind a country count, so it is
         *     gated to full_access (view_only gets 403) and the disclosure is audited; the
         *     aggregate country count/detail stay view-accessible.
         */
        get: operations["country_alumni_geography_countries__country__alumni_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/breakdown": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Breakdown
         * @description Full ranked list for a dimension (the 'View all' breakdown table).
         */
        get: operations["breakdown_geography_breakdown_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/states/{state}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * State Detail
         * @description Count + top cities / employers / industries for one state.
         */
        get: operations["state_detail_geography_states__state__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/states/{state}/alumni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * State Alumni
         * @description Paginated, sortable alumni list for a state.
         *
         *     FERPA: this lists the individual alumni behind a state count, so it is gated
         *     to full_access (view_only gets 403) and the disclosure is audited; the
         *     aggregate state/city counts stay view-accessible.
         */
        get: operations["state_alumni_geography_states__state__alumni_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/radius": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Radius Alumni
         * @description Alumni within ``miles`` of (lat, lng), nearest first.
         *
         *     Distance is city-level (an alumnus's location is their city's coordinates,
         *     via the city_geo crosswalk — the only geographic signal stored). FERPA: this
         *     lists the individual alumni behind a location, so it is gated to full_access
         *     (view_only gets 403) and the disclosure is audited.
         */
        get: operations["radius_alumni_geography_radius_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/geography/cities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * City Detail
         * @description City drill-down: count + employer / industry / grad-year distribution
         *     AND the individual alumni in that city.
         *
         *     FERPA: the response includes the named alumni in the city, so it is gated to
         *     full_access (view_only gets 403) and the disclosure is audited; the aggregate
         *     state/city counts stay view-accessible.
         */
        get: operations["city_detail_geography_cities_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/notes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Notes
         * @description List the notes on one entity, newest first (any view-access role). 404 if
         *     the parent entity doesn't exist. The disclosure is audit-logged. A view_only
         *     caller sees note authors by first name only; editors see full names.
         *
         *     Notes on an ARCHIVED alumnus (or one of their interactions) 404 below
         *     full_access, like the profile itself (#591).
         */
        get: operations["list_notes_notes_get"];
        put?: never;
        /**
         * Create Note
         * @description Create a note. ``notes.manage`` may attach it to an alumni, interaction,
         *     or event; ``notes.create`` alone may attach it to an alumni profile only
         *     (403 otherwise). 404 if the target doesn't exist — or is an archived alumnus
         *     the caller cannot see.
         */
        post: operations["create_note_notes_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/notes/{note_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Note
         * @description Delete a note. ``notes.manage`` may delete any note; ``notes.create``
         *     alone may delete only a note the caller wrote (403 otherwise). 404 if the
         *     note doesn't exist. The body is snapshotted to the audit trail before
         *     removal.
         */
        delete: operations["delete_note_notes__note_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Note
         * @description Edit a note's body. ``notes.manage`` may edit any note; ``notes.create``
         *     alone may edit only a note the caller wrote (403 otherwise). 404 if the note
         *     doesn't exist.
         */
        patch: operations["update_note_notes__note_id__patch"];
        trace?: never;
    };
    "/opportunity-links": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Opportunity Links
         * @description The staff Links tab: filtered, paginated, newest first.
         *
         *     DEFAULTS TO APPROVED. An unfiltered read is the safe read: a caller who does
         *     not ask for unmoderated rows does not get them, whatever their role. A
         *     moderator asking for the queue passes ``?status=pending``.
         *
         *     ``submitted_from`` / ``submitted_to`` are the DATE RECEIVED range (#771) —
         *     what the owner asked for as "listed in a report by date they were given to
         *     us". They bound ``submitted_at``, not ``application_deadline``, and both ends
         *     are inclusive whole days.
         *
         *     ``GET /opportunity-links/export`` takes these EXACT parameters and returns
         *     exactly this population as CSV.
         */
        get: operations["list_opportunity_links_opportunity_links_get"];
        put?: never;
        /**
         * Create Opportunity Link
         * @description Staff manual entry (surveys.manage). Lands APPROVED — the staff member
         *     typing it in is the review. 404 if the alumnus does not exist, 422 if any
         *     field fails the shared validation rules.
         */
        post: operations["create_opportunity_link_opportunity_links_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/opportunity-links/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Opportunity Links
         * @description The dated report (#771): the filtered Links list as a CSV download.
         *
         *     ⚠️ DECLARED BEFORE ``/{link_id}`` — route matching is declaration-ordered, so
         *     a literal path that comes after a ``/{param}`` pattern is never reached and
         *     ``/export`` would 404 as "link id 'export'".
         *
         *     TAKES THE SAME PARAMETERS AS ``GET /opportunity-links`` AND RETURNS THE SAME
         *     POPULATION. Identical names, identical types, identical defaults, resolved by
         *     the same :func:`_resolve_filters` and run through the same
         *     ``build_population_query`` — the only difference is that a report has no
         *     ``limit``/``offset``, because it is the whole set rather than a page. That is
         *     a structural guarantee, not a promise:
         *     ``tests/test_opportunity_link_export_parity.py`` compiles both statements and
         *     asserts the SQL and the binds match.
         *
         *     AUTHORIZATION IS EXACTLY THE LIST'S, deliberately: any view-access role may
         *     export, and asking for ``pending``/``rejected`` needs ``surveys.manage`` here
         *     too. Exporting what you can already see on screen is not an escalation, and
         *     giving the export its own rule is how the two drift.
         *
         *     Over ``MAX_EXPORT_ROWS`` matches the caller gets a 413 asking them to narrow
         *     the dates. Deliberately NOT a silent truncation: a report missing its tail
         *     reads exactly like a complete one.
         *
         *     The cap is a SOFT bound and knowingly so: rows inserted between the count and
         *     the fetch ride along, so a file can exceed it by however many postings arrived
         *     in that window. Closing that would mean holding a lock across the whole export
         *     for a limit whose only job is to keep the response inside the serverless body
         *     cap — the wrong trade, and the drift is bounded by the submit rate limiter.
         *
         *     Audit-logged as ``export_opportunity_links`` with the row count and the
         *     applied filters — what left the system and under which selection, never the
         *     rows.
         *
         *     Returns ``text/csv`` with a ``Content-Disposition: attachment`` filename of
         *     ``opportunity_links_<YYYY-MM-DD>.csv``.
         */
        get: operations["export_opportunity_links_opportunity_links_export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/opportunity-links/semesters": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Opportunity Link Semesters
         * @description The semesters the Links filter offers as checkboxes (#876).
         *
         *     FROM THE DATA, not a fixed calendar window: every semester that has at least
         *     one link under the other current filters, newest first, with its count. A
         *     fixed "last N terms" range would offer boxes that can only ever return
         *     nothing and would hide an older semester that does have postings; this
         *     always offers exactly the terms a report could contain, and the counts tell
         *     staff what each tick adds before they export.
         *
         *     Takes the list's filter parameters MINUS ``semester`` (and paging): the
         *     options must not shrink to whatever is already ticked. Resolved by the same
         *     :func:`_resolve_filters`, so the status default and the status gate are the
         *     list's — a view-only caller sees counts for approved links only, and asking
         *     for ``pending``/``rejected`` without ``surveys.manage`` is the same 403.
         *
         *     ⚠️ DECLARED BEFORE ``/{link_id}``, for the same reason as ``/export``.
         */
        get: operations["list_opportunity_link_semesters_opportunity_links_semesters_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/opportunity-links/{link_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Opportunity Link
         * @description One link. 404 if it does not exist; 403 if it is unmoderated and the
         *     caller may not moderate — the same boundary the list draws, enforced here too
         *     so a direct id fetch is not a way around the status gate.
         */
        get: operations["get_opportunity_link_opportunity_links__link_id__get"];
        put?: never;
        post?: never;
        /**
         * Delete Opportunity Link
         * @description Delete one link (``links.delete``, NOT ``surveys.manage``).
         *
         *     Re-gated onto the same capability the bulk route uses, so deletion has one
         *     rule rather than two: it would be indefensible for a role to be refused the
         *     multi-select and then be able to loop this endpoint to the same effect.
         *     Snapshotted to the audit trail first.
         */
        delete: operations["delete_opportunity_link_opportunity_links__link_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Opportunity Link
         * @description Edit a link (surveys.manage). Only the keys present in the body change,
         *     and the merged row is re-validated as a whole. Does NOT change the moderation
         *     status — fixing a typo in a pending link must not approve it.
         */
        patch: operations["update_opportunity_link_opportunity_links__link_id__patch"];
        trace?: never;
    };
    "/opportunity-links/bulk-delete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Bulk Delete Opportunity Links
         * @description Delete the links a staff member multi-selected (``links.delete``).
         *
         *     POST rather than ``DELETE`` with a body: a request body on DELETE is legal
         *     but under-specified, and proxies and clients are entitled to drop it — which
         *     would turn "delete these three" into a malformed request, or worse, silence.
         *
         *     BEST-EFFORT, and the response says exactly what happened. Every id that
         *     resolves is deleted; ids that no longer resolve come back in ``missing_ids``
         *     instead of failing the batch, because the commonest reason an id is stale is
         *     that the row is already gone. It is still ONE transaction — the rows and
         *     their audit snapshots commit together. See ``OpportunityLinkBulkDeleteResult``
         *     for the full reasoning, and note that a caller wanting strict all-or-nothing
         *     can get it by checking ``missing_ids`` is empty.
         *
         *     Each deleted row is snapshotted to the audit trail individually, exactly as
         *     the single delete does, so a bulk delete is reconstructible row by row.
         *
         *     422 if the list is empty, contains a non-positive id, or exceeds
         *     ``MAX_LINKS_PER_BULK_DELETE`` — the cap is what stops one call from being an
         *     unbounded row-destruction primitive.
         */
        post: operations["bulk_delete_opportunity_links_opportunity_links_bulk_delete_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/opportunity-links/{link_id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Approve Opportunity Link
         * @description Approve a link (surveys.manage), stamping the reviewer and the time.
         *
         *     ⚠️ This records that a named person took responsibility for the link. It is
         *     NOT a check that the URL is safe: scheme gating on the write path stops
         *     ``javascript:``, but no automated rule — and no human eyeballing a queue —
         *     reliably distinguishes a real careers page from a phishing one. See
         *     ``app/schemas/opportunity_link.validate_opportunity_url``.
         */
        post: operations["approve_opportunity_link_opportunity_links__link_id__approve_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/opportunity-links/{link_id}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reject Opportunity Link
         * @description Reject a link (surveys.manage). The row is kept — rejection is a decision
         *     worth having on the record, and it is reversible if it was a mistake.
         */
        post: operations["reject_opportunity_link_opportunity_links__link_id__reject_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tasks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Tasks
         * @description Paginated cross-alumni follow-up tasks, most urgent first by default
         *     (open before completed, then soonest due). Defaults to open tasks only; pass
         *     ``all=true`` to include completed tasks too. ``sort``, ``overdue``,
         *     ``assignee`` and ``q`` further order/filter the set.
         */
        get: operations["list_tasks_tasks_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/vocabulary/state-regions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get State Regions
         * @description The 50-states + DC -> region crosswalk (#283).
         *
         *     Lets the edit form fill in Region the moment an Employment State is picked,
         *     so the value is visible before saving and matches what the server will derive
         *     on write. The frontend must NOT keep its own copy of this map — a hand-copied
         *     map would silently rot and no test could catch the disagreement.
         *
         *     Despite living under ``/vocabulary`` (it is dropdown data for a form, on the
         *     same read gate), this is NOT editable vocabulary: it is static reference data
         *     defined in code, so it has no admin CRUD and cannot be changed at runtime.
         *
         *     Cacheable — the payload is identical for every caller, contains no PII, and
         *     only ever changes on deploy. The one-hour max-age is short enough that a
         *     correction to the map propagates the same day.
         */
        get: operations["get_state_regions_vocabulary_state_regions_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/vocabulary/{category}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Vocabulary
         * @description Active option strings for a category (dropdown payload). An unknown
         *     category (or scope) is a 422.
         *
         *     ``scope=primary`` narrows the ``industry`` category to the primary-industry
         *     options (#282). The terms it hides are still ACTIVE vocabulary and are still
         *     accepted on write — they are only withheld from the primary dropdown.
         */
        get: operations["get_vocabulary_vocabulary__category__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/vocabulary/{category}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Vocabulary Admin
         * @description All terms in a category, INCLUDING inactive ones, for the admin UI.
         */
        get: operations["list_vocabulary_admin_admin_vocabulary__category__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/vocabulary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Vocabulary Term
         * @description Add a term (or reactivate a previously-deactivated identical one).
         *     409 if an active term with the same value already exists in the category.
         *
         *     Returns 201 Created for a genuinely new term, 200 OK when an existing
         *     soft-deleted term was reactivated (nothing new was created) (#176).
         */
        post: operations["create_vocabulary_term_admin_vocabulary_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/vocabulary/{term_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Deactivate Vocabulary Term
         * @description Soft-delete a term (active=false): hidden from new-entry dropdowns, but
         *     still valid on existing records. Idempotent.
         */
        delete: operations["deactivate_vocabulary_term_admin_vocabulary__term_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Vocabulary Term
         * @description Edit a term (rename / reorder / activate-deactivate). 404 if missing;
         *     409 if a rename collides with another term in the same category.
         */
        patch: operations["update_vocabulary_term_admin_vocabulary__term_id__patch"];
        trace?: never;
    };
    "/admin/vocabulary/{term_id}/permanent": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Vocabulary Term
         * @description Permanently remove a term (hard delete), unlike the soft-delete DELETE
         *     above. Existing records that already stored this value keep it — only the
         *     managed option is removed, so it no longer appears in any admin list or
         *     dropdown and cannot be restored. Writes an audit row. 404 if missing.
         */
        delete: operations["delete_vocabulary_term_admin_vocabulary__term_id__permanent_delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/support-contacts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Support Contacts
         * @description The support contacts to show a logged-in user (ordered).
         */
        get: operations["list_support_contacts_support_contacts_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/support-contacts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Support Contacts Admin
         * @description Same list, behind the engineer gate, for the editor UI.
         */
        get: operations["list_support_contacts_admin_admin_support_contacts_get"];
        put?: never;
        /**
         * Create Support Contact
         * @description Add a support contact (engineer only).
         */
        post: operations["create_support_contact_admin_support_contacts_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/support-contacts/{contact_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Support Contact
         * @description Remove a support contact (engineer only). 404 if missing.
         */
        delete: operations["delete_support_contact_admin_support_contacts__contact_id__delete"];
        options?: never;
        head?: never;
        /**
         * Update Support Contact
         * @description Edit a support contact (engineer only). 404 if missing.
         */
        patch: operations["update_support_contact_admin_support_contacts__contact_id__patch"];
        trace?: never;
    };
    "/survey/contact": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey Contact
         * @description PUBLIC, and unlike everything else here NOT token-gated: the one support
         *     contact the survey may name, or ``null``.
         *
         *     ⚠️ WHY THIS EXISTS AT ALL. The same two fields already ride on
         *     ``GET /respond/{token}``, and that is what the real survey screens read. This
         *     endpoint exists for the DEMO survey (``/survey/demo``), which renders sample
         *     data without a token and so can never call that one. Without it the demo
         *     silently omits a control the real survey shows, which is the sample-survey
         *     drift we keep having to fix: staff sign off on a survey the alum does not get.
         *
         *     ⚠️ WHY IT IS ACCEPTABLE TO SERVE THIS WITHOUT A TOKEN. It is one row, two
         *     fields, and only for a row somebody deliberately labelled for the survey --
         *     never the seeded Engineer / Super Admin rows. The same address is already
         *     handed to every alumnus holding a survey link, and its whole purpose is to be
         *     written to. Jake made this call explicitly (2026-08-29) so the public demo
         *     matches what alumni see.
         *
         *     ⚠️ WHAT IT MUST NEVER BECOME. Not a list, not any other contact, and not any
         *     other field. ``GET /support-contacts`` stays authenticated: this is a narrow,
         *     named exception, not the start of a public directory of staff addresses.
         *
         *     Rate-limited by CLIENT IP, not by token -- there is no token here to key on,
         *     which is exactly what makes this route different from every other public one
         *     in this file.
         */
        get: operations["survey_contact_survey_contact_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/respond/{token}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey Respond Info
         * @description PUBLIC (token-gated, no login): the alum's current on-file info for the
         *     confirm page. The signed token is the credential — an invalid or expired one
         *     404s with the same message either way.
         *
         *     ``Cache-Control: no-store`` (#597): the body is the alum's on-file PII, and
         *     the URL carries the bearer token, so no browser, proxy or shared cache may
         *     keep a copy. Set here explicitly rather than relying only on the app-wide
         *     default in ``app.main`` — this is the one PUBLIC route that returns PII.
         */
        get: operations["survey_respond_info_survey_respond__token__get"];
        put?: never;
        /**
         * Survey Submit
         * @description PUBLIC (token-gated): stage the alum's submitted changes for admin review.
         *     Nothing is applied to the record here.
         *
         *     An over-cap payload is a 413 and stages nothing — see `_oversized_submission`.
         *
         *     ALSO records a "yes, everything is correct" confirmation (#755): post
         *     `{"fields": {}, "confirmed_only": true}` and the alum's reply goes on record
         *     with nothing to review. Deliberately the SAME endpoint rather than a sibling
         *     of `/links` and `/photo`: those two carry a different KIND of thing (rows in
         *     another table, bytes in a bucket), while a confirmation is the same survey
         *     reply with an empty payload — same token check, same limiter budget, same
         *     caps, no second public write path to keep in step with this one.
         */
        post: operations["survey_submit_survey_respond__token__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/respond/{token}/links": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Survey Submit Opportunity Links
         * @description PUBLIC (token-gated, no login): stage the alum's internship / job links
         *     for staff review (#441). Every link lands PENDING.
         *
         *     A SEPARATE call from `POST /respond/{token}` on purpose, not an extra key in
         *     that body. The field submit is built on "one survey question maps to one
         *     database column" — its payload keys are literally `table.column` — and an
         *     opportunity has a url, a location, a role type, a deadline and a description
         *     of its own, several per alum. It gets its own table, its own write path, and
         *     its own moderation, and it does NOT enter the survey field whitelist or the
         *     response review queue.
         *
         *     THE URL IS PUBLIC INPUT RENDERED AS AN HREF TO A SIGNED-IN STAFF MEMBER. It
         *     is validated on THIS path, server-side, by the same function the staff create
         *     route uses — see `app/schemas/opportunity_link.validate_opportunity_url` for
         *     what scheme gating does and does not defend, and why the later human approval
         *     is a governance control rather than a filter that catches phishing.
         *
         *     A bad field is a 422 for the whole batch, not a silently dropped value: unlike
         *     the field whitelist there is no existing good value to protect here, and an
         *     alum at their keyboard can fix what they are told about.
         */
        post: operations["survey_submit_opportunity_links_survey_respond__token__links_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/respond/{token}/photo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Survey Submit Photo
         * @description PUBLIC (token-gated): attach a NEW profile photo to a just-staged response.
         *
         *     That can be an existing pending row: a repeat submission merges into it and
         *     returns its id (#655), and the newest photo replaces the older staged one.
         *
         *     A separate step from the JSON field-submit so the field submit is unaffected.
         *     The signed token gates it (no login).
         *
         *     ⚠️ THIS IS THE ONLY GENUINELY UNTRUSTED UPLOADER IN THE SYSTEM — a stranger
         *     holding a mailed link, with no account and no staff review before the bytes
         *     land. So the image is NORMALISED here (decoded and re-encoded as our own
         *     JPEG) rather than merely inspected, and what reaches the bucket is our
         *     output. `apply_response` normalises again when it promotes the photo onto the
         *     real profile; that repetition is deliberate — see the comment there.
         *
         *     The photo only becomes the alum's headshot if an admin applies the response.
         */
        post: operations["survey_submit_photo_survey_respond__token__photo_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaigns/{grad_year}/responses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey Pending Responses
         * @description Admin review queue: pending responses for a grad year, each with a diff.
         *     Audit-logged (``read_survey_responses``, #591) — the diffs carry what each
         *     alum submitted.
         */
        get: operations["survey_pending_responses_survey_campaigns__grad_year__responses_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/no-year/responses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey Pending Responses Without Year
         * @description Admin review queue for submissions with NO class year (api#696): friends
         *     of the program, who are sent the survey from their profile and usually have
         *     no graduation year, so no class queue would ever show their reply. Same
         *     gate, rows and audit as the per-year queue; approve/reject are the same
         *     ``/responses/{id}`` routes.
         */
        get: operations["survey_pending_responses_without_year_survey_no_year_responses_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/responses/{response_id}/apply": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Survey Apply Response
         * @description Apply a staged response to the alum's record.
         *
         *     Returns any soft duplicate warnings the apply raised (#646). A survey can now
         *     change an alum's name, and a rename can collide with an existing record —
         *     the same fuzzy first + last + graduation-year check the staff rename path
         *     runs (#627). It NEVER blocks: the write has already happened by the time this
         *     returns, exactly as on that path.
         *
         *     `photo_dropped` says a staged photo could not be decoded and was discarded
         *     while the field changes went through. The UI MUST show it: otherwise the
         *     reviewer approves a submission that plainly carried a photo and never learns
         *     the profile still has the old one.
         *
         *     Was a bodyless 204 before #646.
         *
         *     409 when `expected_submitted_at` is sent and the submission has changed since
         *     the reviewer loaded it (a repeat submission merged in, #655/#657). Nothing is
         *     applied; the reviewer reloads and looks again.
         */
        post: operations["survey_apply_response_survey_responses__response_id__apply_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/responses/{response_id}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Survey Reject Response
         * @description Reject a staged response — nothing is written to the record.
         */
        post: operations["survey_reject_response_survey_responses__response_id__reject_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/graduation-years": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey Graduation Years
         * @description Distinct graduation years present in the DB (eligible alumni) + counts,
         *     newest first — powers the console's year picker.
         */
        get: operations["survey_graduation_years_survey_graduation_years_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/usage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey Send Usage
         * @description Real Resend send usage (emails actually sent today / this calendar month),
         *     for the console's daily/monthly tallies against the send caps.
         */
        get: operations["survey_send_usage_survey_usage_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/send-config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Survey Send Config
         * @description The account-wide send cap the scheduler paces against — the daily/monthly
         *     email budget and whether it's enforced.
         */
        get: operations["get_survey_send_config_survey_send_config_get"];
        put?: never;
        /**
         * Update Survey Send Config
         * @description Update the send cap. ``enabled=false`` removes the internal cap (e.g. after
         *     upgrading the Resend plan) — sends are then limited only by Resend itself.
         */
        post: operations["update_survey_send_config_survey_send_config_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/message": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Survey Message
         * @description The survey email's current copy — subject, intro, closing, and which
         *     "here's what we have on file" rows it shows.
         *
         *     Never blank: a missing row or an empty column resolves to the built-in
         *     default field by field, so what comes back is always exactly what the next
         *     send would use. `is_customized` compares the resolved copy against those
         *     defaults rather than asking whether a row exists, which is what lets the
         *     editor decide whether "Reset to default" would do anything.
         *
         *     Read UNCACHED, like the alert-template console read: staff must see what is
         *     stored right now, or an edit appears not to have taken.
         */
        get: operations["get_survey_message_survey_message_get"];
        /**
         * Update Survey Message
         * @description Rewrite the survey email's copy. A whole-message save, not a patch.
         *
         *     422 with a message staff can act on if a field is empty after trimming, is
         *     over its length cap, carries a control or invisible character (the subject
         *     additionally may not contain a line break — that is header injection, not
         *     formatting), or if `on_file_fields` names a row the email cannot build.
         *
         *     ⚠️ WHAT THIS CANNOT DO. It cannot add an on-file field: the selection is
         *     validated against, and stored in the order of, `survey_message.ON_FILE_FIELDS`
         *     and intersected with it again at render time, so it can only ever HIDE rows
         *     the email already knew how to fill. It also cannot inject markup — the copy
         *     is HTML-escaped before the paragraph breaks are added, exactly like the
         *     on-file values beside it.
         *
         *     Audited (`update_survey_message`). The audit row records THAT the outbound
         *     copy changed and by whom, not the prose: the wording itself is one SELECT
         *     away, and an audit row is not the place to keep a copy of an email body. A
         *     staff actor's row lands in `audit_logs`; an engineer's is rerouted into
         *     `engineer_action_log` by the `before_flush` guard (#199), which is the
         *     correct destination for either.
         */
        put: operations["update_survey_message_survey_message_put"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/message/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reset Survey Message
         * @description Put the survey email's copy back to the Career Directors' original text.
         *
         *     Deletes the override row, after which the email says exactly what it said
         *     before anybody edited it.
         *
         *     Answers a reset of already-default copy with a clean 200, not a 404: this is
         *     the recovery path from wording that reads badly, and a second click landing
         *     as an error is the same lockout-shaped mistake as rate-limiting the
         *     maintenance-mode *disable* route. The audit row records whether anything was
         *     actually cleared, so the trail still distinguishes the two.
         */
        post: operations["reset_survey_message_survey_message_reset_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaigns/{grad_year}/send": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send Survey Campaign
         * @description Send the survey to a graduation year now (dry run by default).
         *
         *     A REAL send to a year that has NO campaign CREATES one (#405), anchored to
         *     the day the initial email actually went out, and says so via
         *     `campaign_created`. The campaign is what the daily cron runs the day-0/+7/+14
         *     cadence from — without it the manual send delivered the initial and the two
         *     reminders silently never fired, with nothing in the UI saying so. It cannot
         *     re-send the initial: the campaign opens on the very cycle this send claimed
         *     under, so those send-log rows are already its stage 0.
         *
         *     A dry run creates nothing (it claims nothing, and the creation is driven by
         *     what is in `survey_send_log`). An existing campaign is never replaced —
         *     changing a campaign's start date is `POST /schedules`, and re-running the
         *     year is `POST /schedules/{year}/new-cycle`.
         */
        post: operations["send_survey_campaign_survey_campaigns__grad_year__send_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaigns/{grad_year}/recipients": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey Recipient Breakdown
         * @description Who this year's survey would reach, and who it would not (#392).
         *
         *     The console's send confirmation reads THIS rather than doing its own
         *     arithmetic on the year picker's totals. That arithmetic
         *     (``total_alumni - responded``) ignored suppression, unreachable alumni and
         *     the shared-address dedupe, so the button promised a number the send could not
         *     deliver — the parity bug this codebase keeps re-growing.
         *
         *     The same function backs `SurveySendResult.breakdown`, so the figure shown
         *     before a send and the figure explaining it afterwards cannot disagree.
         *
         *     Read-only, sends nothing, takes no send lock — safe to poll while the daily
         *     cron is mid-run. Gated like the rest of the console. Audit-logged
         *     (``read_survey_recipients``, #591).
         */
        get: operations["survey_recipient_breakdown_survey_campaigns__grad_year__recipients_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaigns/{grad_year}/unreachable": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Survey Unreachable
         * @description The alumni this year's survey CANNOT email, by name (#392).
         *
         *     ``SurveyRecipientBreakdown.unreachable`` is this set as a count; this is the
         *     worklist behind it, so "we can't reach 20 of them" becomes something staff
         *     can act on. Each row says WHY and shows whatever is in the two email columns,
         *     because a typo'd work address is fixable on sight while a wholly missing one
         *     has to be chased.
         *
         *     Campaign-scoped, NOT schedule-scoped: a year with no schedule still has a
         *     contact-data gap worth seeing, so this never 404s — an empty list means
         *     everyone is reachable.
         *
         *     Contains no suppressed alumni. Deceased / Do Not Contact are excluded from
         *     the campaign by decision, not by a gap, and must never be presented as people
         *     to chase for an address.
         *
         *     Read-only and gated like the rest of the console (it returns alumni contact
         *     details). Audit-logged (``read_survey_unreachable``, #591).
         */
        get: operations["list_survey_unreachable_survey_campaigns__grad_year__unreachable_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaigns/{grad_year}/bounced": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Survey Bounced
         * @description The alumni whose survey email for this year PERMANENTLY bounced (#858).
         *
         *     Fed by Resend's ``email.bounced`` webhook (``POST /webhooks/resend``). The
         *     companion to ``/unreachable``: that one lists people with no usable address
         *     on file; this one lists people whose address LOOKED usable and was refused
         *     by the receiving server, so staff can correct it on the profile.
         *
         *     Permanent ("hard") bounces only -- a temporary one is stored but not listed
         *     (owner decision). Read-only: listing someone changes nothing about them.
         *     Emails sent before message ids were recorded cannot be matched, so a year
         *     surveyed only before this shipped lists nobody.
         *
         *     Gated like ``/unreachable`` (``surveys.manage``) and AUDITED like the other
         *     survey name lists (#422): the row records who asked for which year, never
         *     who was returned.
         */
        get: operations["list_survey_bounced_survey_campaigns__grad_year__bounced_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaigns/{grad_year}/held-out": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Survey Held Out
         * @description WHO this year's send is holding out, and why (#658).
         *
         *     `SurveyRecipientBreakdown` gives the three exclusions as counts; this expands
         *     them into people. It was written for one specific dead end: a campaign was
         *     deleted and re-sent, the console said "1 already replied within the last
         *     year", and there was no way to find out who. The behaviour was right —
         *     retiring a cycle deliberately does not clear the 365-day annual window for
         *     alumni who actually ANSWERED — but a "1" nobody can expand is not something
         *     an operator can act on, so the cohort was searched by name until she turned
         *     up.
         *
         *     `already_responded` rows carry `last_reply_at`, which is the fact the
         *     decision turns on: a reply from three months ago is a reason to leave someone
         *     alone; one that predates a retired campaign may not be. The way to act on it
         *     is `GET /survey/alumni/{alumni_id}/state` and then, if warranted, `POST
         *     /survey/alumni/{alumni_id}/reset` — this endpoint changes nothing itself.
         *
         *     `reason` narrows to one bucket; omit it for all three. `total` is always the
         *     size of the FULL filtered set, so it can be checked against the matching
         *     breakdown count — both come from the same predicates and are supposed to be
         *     identical. Paged (default 200, max 1000) because the responded bucket grows
         *     for the life of a campaign.
         *
         *     ENGINEER-GATED (`RequireEngineer`), matching the state/reset pair it exists to
         *     inform rather than the console's assignable `surveys.manage`. It names alumni
         *     who replied and when — and it is read as the first half of a decision about
         *     who receives a real email, exactly like `GET /survey/alumni/{id}/state`, whose
         *     gate is narrowed for that same reason.
         *
         *     AUDITED (#422): naming alumni and dating their replies is a disclosure, so
         *     the read writes a `read_survey_held_out` row recording who asked and for which
         *     year/bucket/page — never any of the people it returned.
         */
        get: operations["list_survey_held_out_survey_campaigns__grad_year__held_out_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Survey Schedules
         * @description All auto-send schedules (newest cohort first) + per-stage sent counts.
         *
         *     Gated on the read-only progress view (`surveys.progress`, #605) — or
         *     `surveys.manage`, which includes it — because this is the list the
         *     Progress tab is drawn from. It carries counts and campaign state only, no
         *     alumni; the one person it names is the staff member who started each
         *     campaign (`created_by`, a display name).
         *
         *     Also backs the engineer Surveys console (which needs who started each
         *     campaign and when) — the console reads this rather than a second endpoint,
         *     since it wants exactly this list. The engineer holds every capability, so
         *     the gate already admits them.
         *
         *     Carries each running campaign's next send (#562) — the only schedule read
         *     that does.
         */
        get: operations["list_survey_schedules_survey_schedules_get"];
        put?: never;
        /**
         * Create Survey Schedule
         * @description Create — or replace — the auto-send schedule for a graduation year.
         */
        post: operations["create_survey_schedule_survey_schedules_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}/new-cycle/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Preview Survey New Cycle
         * @description What starting a new survey cycle for this year would do (#357).
         *
         *     Read-only: nothing is scheduled and nothing is sent. Backs the confirmation
         *     shown before the irreversible `new-cycle` call, so staff see how many alumni
         *     would be emailed — and how many of those already received the current
         *     cycle — before committing to it.
         */
        get: operations["preview_survey_new_cycle_survey_schedules__grad_year__new_cycle_preview_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}/new-cycle": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start Survey New Cycle
         * @description Start the NEXT survey campaign for a graduation year (#357).
         *
         *     Advances the year's cycle, making the whole eligible cohort emailable again
         *     while every previous cycle's send log stays intact as history. Nothing is
         *     deleted.
         *
         *     Deliberately separate from `POST /schedules`, which REPLACES a year's
         *     schedule without advancing the cycle (Jake, 2026-08-03). That one is the
         *     "I mistyped the start date" correction and must never re-email anyone; this
         *     one is the annual re-run and always will. Confirm with the user against
         *     `new-cycle/preview` first — the send it sets up cannot be recalled.
         *
         *     409 when the year's current cycle was itself started less than 14 days ago
         *     (api#736: a second press would abandon its reminders and re-send the first
         *     survey), unless the body sets `force: true`.
         */
        post: operations["start_survey_new_cycle_survey_schedules__grad_year__new_cycle_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/bulk": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Survey Schedules Bulk
         * @description Create — or replace — the auto-send schedule for many graduation years in
         *     one call. A duplicate year in the payload resolves to a single row (last one
         *     wins). Returns the full, refreshed schedule list.
         */
        post: operations["create_survey_schedules_bulk_survey_schedules_bulk_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}/non-responders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Survey Non Responders
         * @description Who needs MANUAL follow-up for this year's current campaign (#359).
         *
         *     The alumni who received all three of this cycle's emails and never replied —
         *     #151's third step. `SurveyScheduleItem.non_responders` is the same set as a
         *     count; this is the call sheet behind it, so "N never responded" is something
         *     staff can act on rather than just read.
         *
         *     Read-only, and gated like the rest of the console (full access) because it
         *     returns alumni contact details. Empty list = nobody left to chase; 404 = the
         *     year has no campaign at all. Cycle-scoped: a previous campaign's
         *     non-responders are not in here. Audit-logged
         *     (``read_survey_non_responders``, #591).
         */
        get: operations["list_survey_non_responders_survey_schedules__grad_year__non_responders_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/no-reply/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Survey No Reply All
         * @description Every year's "No reply yet" people as one CSV (#836).
         *
         *     The all-years twin of `GET /schedules/{grad_year}/no-reply/export` — the
         *     Progress table's totals-row Export. Its row count is the footer's "No reply
         *     yet" total minus archived alumni, which the file leaves out. Same gate,
         *     same columns, same audit trail.
         */
        get: operations["export_survey_no_reply_all_survey_schedules_no_reply_export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}/no-reply/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Survey No Reply
         * @description This year's "No reply yet" people as a CSV download (#836).
         *
         *     The Progress table's "No reply yet" column (`recipients - replied`
         *     on `SurveyScheduleItem`): emailed in the year's current cycle, with no
         *     pending, applied or confirmed reply inside the re-survey window that a
         *     reset has not superseded. A `rejected`-only alum IS in it — a discarded
         *     submission is not a reply. Built from the same shared predicate as the
         *     counts, except that archived alumni are left out, as in the follow-up call
         *     sheet — so the row count is the column minus its archived alumni.
         *
         *     Not to be confused with `GET /schedules/{grad_year}/non-responders`, the
         *     manual follow-up call sheet, which also requires all three emails and so is
         *     a subset of this until the campaign ends.
         *
         *     Columns: Name, Graduation year, Email, Phone, Emails sent this cycle, Last
         *     email sent (date), NetID, Employer, Title, Industry, Work City, Work State,
         *     Work Country (the employer's location), LinkedIn, Last Updated (date the
         *     record last changed), Profile Link (the app's profile URL; empty when the
         *     frontend URL is not configured). Formula-injection-safe. Gated by
         *     `RequireAlumniExport`, not the surveys guard: bulk contact details leave the
         *     system here, and every file of alumni data does so under that one capability
         *     (as the event attendee export does). Audit-logged as
         *     `export_survey_no_reply`. 404 = no campaign for the year. Returns `text/csv`
         *     as `survey_no_reply_<year>_<YYYY-MM-DD>.csv`.
         */
        get: operations["export_survey_no_reply_survey_schedules__grad_year__no_reply_export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/replied/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Survey Replied All
         * @description Every year's "Replied" people as one CSV (#605).
         *
         *     The all-years twin of `GET /schedules/{grad_year}/replied/export`. Its row
         *     count is the summed `replied` column minus archived alumni, which the file
         *     leaves out. Same gate, same columns, same audit trail.
         */
        get: operations["export_survey_replied_all_survey_schedules_replied_export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}/replied/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Survey Replied
         * @description This year's "Replied" people as a CSV download (#605).
         *
         *     The Progress table's `replied` column — the same people the
         *     `GET /schedules/{grad_year}/responders` "replied" hover lists: emailed in
         *     the year's current cycle with a pending, applied or confirmed reply inside
         *     the re-survey window that a reset has not superseded. A `rejected`-only alum
         *     is NOT in it (they are in the no-reply file). Archived alumni are left out,
         *     as in the no-reply file, so the row count is the column minus its archived
         *     alumni.
         *
         *     Columns: every no-reply column (Name, Graduation year, Email, Phone, Emails
         *     sent this cycle, Last email sent, NetID, Employer, Title, Industry, Work
         *     City, Work State, Work Country, LinkedIn, Last Updated, Profile Link), then
         *     Mailing Address 1, Mailing Address 2, Mailing City, Mailing State, Mailing
         *     Zip, Mailing Country. Formula-injection-safe. Gated by `RequireAlumniExport`
         *     (via the shared export rate limit) for the same reason as the no-reply file.
         *     Audit-logged as `export_survey_replied`. 404 = no campaign for the year.
         *     Returns `text/csv` as `survey_replied_<year>_<YYYY-MM-DD>.csv`.
         */
        get: operations["export_survey_replied_survey_schedules__grad_year__replied_export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/needs-follow-up/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Survey Needs Follow Up All
         * @description Every year's "Needs follow-up" people as one CSV (#889).
         *
         *     The all-years twin of `GET /schedules/{grad_year}/needs-follow-up/export`.
         *     Its row count is the summed `non_responders` column minus archived alumni,
         *     which the file leaves out. Same gate, same columns, same audit trail.
         */
        get: operations["export_survey_needs_follow_up_all_survey_schedules_needs_follow_up_export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}/needs-follow-up/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Survey Needs Follow Up
         * @description This year's "Needs follow-up" people as a CSV download (#889).
         *
         *     The Progress table's "Needs follow-up" column (`non_responders` on
         *     `SurveyScheduleItem`): received all three of the year's current-cycle
         *     emails and never replied — the same people as the call sheet
         *     `GET /schedules/{grad_year}/non-responders`, built from the same select as
         *     the count. Archived alumni are left out, as on the call sheet, so the row
         *     count is the column minus its archived alumni.
         *
         *     Columns: the no-reply file's (Name, Graduation year, Email, Phone, Emails
         *     sent this cycle, Last email sent, NetID, Employer, Title, Industry, Work
         *     City, Work State, Work Country, LinkedIn, Last Updated, Profile Link).
         *     Formula-injection-safe. Gated by `RequireAlumniExport` (via the shared
         *     export rate limit) for the same reason as the no-reply file. Audit-logged
         *     as `export_survey_needs_follow_up`. 404 = no campaign for the year. Returns
         *     `text/csv` as `survey_needs_follow_up_<year>_<YYYY-MM-DD>.csv`.
         */
        get: operations["export_survey_needs_follow_up_survey_schedules__grad_year__needs_follow_up_export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}/responders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Survey Responders
         * @description Who is behind this year's `replied` and `confirmed` counts (#836).
         *
         *     The Progress tab shows those two counts per year; hovering one lists the
         *     names. Same population as the counts on `SurveyScheduleItem` — current
         *     cycle, re-survey window, not superseded by a reset, distinct alumni — so
         *     each list is exactly as long as the number it hangs off.
         *
         *     Gated like `GET /schedules` (the counts it expands): the read-only
         *     `surveys.progress` view, or `surveys.manage` (#605). Returns only an id, a
         *     display name and a fill time per alum — no contact details, which is why it
         *     can sit on the read-only gate while the non-responders call sheet cannot. 404 = the year
         *     has no campaign at all; two empty lists = nobody has answered yet.
         *     Audit-logged (``read_survey_responders``, #591).
         */
        get: operations["list_survey_responders_survey_schedules__grad_year__responders_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pause Survey Schedule
         * @description Pause a graduation year's schedule — sending stops until it is resumed.
         *
         *     The reversible stop, alongside the terminal `cancel`; same full-access gate,
         *     since a routine "hold this cohort for a few days" is less drastic than the
         *     cancel already available here. Pausing an already-paused campaign succeeds
         *     unchanged; pausing a completed or cancelled one is a 409.
         */
        post: operations["pause_survey_schedule_survey_schedules__grad_year__pause_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Resume Survey Schedule
         * @description Resume a paused schedule where its cadence left off.
         *
         *     `start_date` is shifted forward by however long it was paused, so the stage
         *     the cron sends next is the one that was due when it stopped — a pause never
         *     silently ages a campaign past its reminder windows. Resuming a campaign that
         *     is already running succeeds unchanged; resuming a completed or cancelled one
         *     is a 409 (cancel stays terminal).
         */
        post: operations["resume_survey_schedule_survey_schedules__grad_year__resume_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/pause-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pause All Survey Schedules
         * @description Pause EVERY running survey campaign at once — the reversible kill switch.
         *
         *     Sits beside `cancel-all` in the engineer console and is gated the same way
         *     (RequireEngineer): a blanket stop of every cohort is a maintenance action
         *     whatever its reversibility. Each paused year can be resumed individually and
         *     picks its cadence up where it stopped. Returns the count + the years paused
         *     so the console can report exactly what it stopped; calling it with nothing
         *     running succeeds and reports 0.
         */
        post: operations["pause_all_survey_schedules_survey_schedules_pause_all_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cancel Survey Schedule
         * @description Cancel a graduation year's schedule — no further sends.
         *
         *     Terminal, and non-destructive: the row stays with its `cycle_seq`, next to
         *     the send log it explains. This is what a campaign that has already emailed
         *     people gets instead of `DELETE` below (#398). Audited.
         */
        post: operations["cancel_survey_schedule_survey_schedules__grad_year__cancel_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/{grad_year}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Survey Schedule
         * @description Remove a survey campaign — ANY campaign, whatever its status (#398).
         *
         *     For the campaign scheduled against the wrong year, or created by mistake:
         *     pausing hid it, but the row stayed forever. This removes it, and with it any
         *     future send (the cron only ever selects rows that exist). No status is
         *     exempt — `scheduled`, `active`, `paused`, `completed` and `cancelled` all
         *     delete. The first cut refused any campaign that had ever emailed anyone,
         *     which in practice meant every real one.
         *
         *     DELETES NO HISTORY. `survey_send_log` and `survey_responses` are not touched
         *     here or anywhere in this path — a "delete campaign" that took the alumni's
         *     submitted answers with it is precisely what Jake ruled out on #395 the same
         *     day. The response says how many of each were kept.
         *
         *     What it does instead of refusing: RETIRES the campaign's cycle. The deleted
         *     row's `cycle_seq` is recorded in `survey_campaign_retirement`, and the next
         *     campaign for that year starts above it — so the alumni this one emailed are
         *     eligible again, and the send log's unique key cannot refuse their new rows.
         *     Without that, deleting the row would leave the send-log rows looking like the
         *     current cycle's and the next campaign would find everyone already emailed and
         *     send to nobody (#357). Alumni who ANSWERED stay held out by the 365-day
         *     annual window, exactly as after a new cycle.
         *
         *     `POST /schedules/{year}/cancel` is still here and still distinct: it stops a
         *     live campaign and KEEPS it listed with its counts.
         *
         *     Engineer-gated like the other maintenance controls (pause-all / cancel-all /
         *     per-alumnus reset) rather than `surveys.manage`, which is assignable.
         */
        delete: operations["delete_survey_schedule_survey_schedules__grad_year__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/schedules/cancel-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cancel All Survey Schedules
         * @description Stop EVERY running survey campaign at once — the engineer kill switch.
         *
         *     Cancels all scheduled/active schedules in one statement, which is what stops
         *     the daily cron sending (it only picks up those two statuses). Deliberately
         *     narrower than the full-access per-year cancel: a blanket stop of every cohort
         *     is a maintenance action, so it is engineer-gated (RequireEngineer) like the
         *     rest of the engineer console. Returns the count + the years cancelled so the
         *     console can report exactly what it stopped; calling it with nothing running
         *     succeeds and reports 0.
         */
        post: operations["cancel_all_survey_schedules_survey_schedules_cancel_all_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/alumni/{alumni_id}/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey Alumnus State
         * @description One alumnus's survey state: what was emailed, what came back, and what is
         *     holding them out of the next send (#395).
         *
         *     Read-only, and the REQUIRED first half of the reset below — the engineer has
         *     to be able to see that someone looks "blocked" only because they legitimately
         *     replied three months ago, in which case re-asking them may not be wanted.
         *     `blocked_reasons` says so in plain words; empty means a reset would change
         *     nothing at all.
         *
         *     Engineer-gated (`RequireEngineer` = the non-assignable `engineer`
         *     capability), matching its twin below: the read exists to inform that one
         *     decision, so widening it would only invite the reset to be run blind.
         *
         *     AUDITED (#422): this is a named alumnus's survey history, so the read writes a
         *     `read_survey_alumni_state` row saying who looked at whose record — the reset
         *     below was already audited, and the read that justifies it now is too. The row
         *     carries the alumni_id and nothing the response returned.
         */
        get: operations["survey_alumnus_state_survey_alumni__alumni_id__state_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/alumni/{alumni_id}/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Survey Reset Alumnus
         * @description Make ONE alumnus surveyable again (#395) — the UI replacement for
         *     hand-running DELETE statements, which now deletes nothing itself.
         *
         *     DESTROYS NOTHING (Jake, 2026-08-05). It records a reset in
         *     `survey_reset_log`; their submitted answers, the record of the emails sent to
         *     them, and any staged survey photo all stay in the database and on their
         *     profile. A `pending` answer stays pending and stays in the review queue.
         *     Eligibility queries stop counting what predates the reset — that is the
         *     entire effect. Callers must show `GET /survey/alumni/{alumni_id}/state`
         *     first, because a reset that unblocks nothing is simply noise.
         *
         *     Gated on `RequireEngineer` — the `engineer` capability, which is the one
         *     capability the permission editor cannot grant to another role. Deliberately
         *     NOT `surveys.manage`: that capability IS assignable, and this button decides
         *     who receives a real email, so it stays with the maintenance controls
         *     (pause-all / cancel-all) rather than with response review.
         *
         *     Scoped to exactly one alumnus. There is no bulk or cohort variant; the annual
         *     cohort re-run is `POST /schedules/{grad_year}/new-cycle`.
         */
        post: operations["survey_reset_alumnus_survey_alumni__alumni_id__reset_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/alumni/{alumni_id}/one-off": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Survey One Off Preview
         * @description What the profile's "Send survey" button would do for this alum.
         *
         *     Who it goes to (name + the ONE address: personal, then work), when they were
         *     last sent a survey of any kind, and -- when it can't be sent -- why
         *     (deceased / Do Not Contact, no usable email, no graduation year, their
         *     class's campaign paused or stopped). Sends nothing.
         *
         *     Gated like the profile's Edit button (`alumni.edit`).
         */
        get: operations["survey_one_off_preview_survey_alumni__alumni_id__one_off_get"];
        put?: never;
        /**
         * Survey One Off Send
         * @description Send the survey to this ONE alum now (a REAL send -- there is no dry run;
         *     `GET` this same path is the preview).
         *
         *     Same email, copy and 7-day link as the class send, and the same day-7 and
         *     day-14 reminders if they don't reply. It is NOT the class campaign: it is
         *     logged apart from `survey_send_log`, so it never uses up, completes or
         *     blocks their class's one-time send, and the class send still emails them.
         *
         *     Counts toward the daily/monthly send cap, takes the send lock, and is
         *     refused (409, nothing sent) when they can't be sent to, the cap is spent,
         *     another send is running, or their class's campaign is paused or stopped.
         *     Re-sending to the same person is allowed, but within 24 hours of their last
         *     survey email (class or one-off) only with `{"confirm_resend": true}`;
         *     without it the answer is 409 with `error.code` = `resend_confirm_required`
         *     and `error.last_sent_at` (ISO 8601), and nothing is sent. A fourth one-off to
         *     the same person within 24 hours is refused (409) even with it. Audited on the
         *     alum's record.
         *
         *     Gated like the profile's Edit button (`alumni.edit`), and braked to 10 sends
         *     per editor per 10 minutes (429).
         */
        post: operations["survey_one_off_send_survey_alumni__alumni_id__one_off_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/cron/run": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Survey Cron Run
         * @description Run the survey send scheduler (POST). See :func:`_run_cron`.
         */
        post: operations["survey_cron_run_survey_cron_run_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/new/{key}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * New People Survey Info
         * @description PUBLIC: the rules the form renders from. No PII: the required field keys
         *     and the one support contact the normal survey already shows.
         */
        get: operations["new_people_survey_info_survey_new__key__get"];
        put?: never;
        /**
         * New People Survey Submit
         * @description PUBLIC: hold a submission for review. Nothing is added to the database.
         *
         *     * Wrong key or link off: 404, the same message for both.
         *     * Honeypot (``website``) filled: 200 ``{"received": true}`` and NOTHING is
         *       stored, so a bot learns nothing from the response.
         *     * Over the survey's size caps: 413, nothing stored.
         *     * A required group unanswered (or answered with a value the survey refuses),
         *       no state for a US country, or a BYU ID that is not 9 digits: 422 naming
         *       the field keys.
         *     * Holding queue full: 429, nothing stored.
         */
        post: operations["new_people_survey_submit_survey_new__key__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/new-people/link": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get New People Link
         * @description The shared link. Created, switched OFF, the first time it is read.
         */
        get: operations["get_new_people_link_survey_new_people_link_get"];
        /**
         * Update New People Link
         * @description Switch the link on or off. Audited (never the key).
         */
        put: operations["update_new_people_link_survey_new_people_link_put"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/new-people/link/reissue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reissue New People Link
         * @description A new key. The old URL stops working immediately; on/off is unchanged.
         */
        post: operations["reissue_new_people_link_survey_new_people_link_reissue_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/new-people/submissions/count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Count New People Submissions
         * @description How many new-people submissions wait for review (fa-web-app #958) -- the
         *     small number on the top bar. Same capability as the queue itself
         *     (``surveys.manage``), so only people who can review see it.
         *
         *     A bare count with no PII, so it is neither audit-logged nor charged to the
         *     browse read budget: the top bar asks on every page, and spending the
         *     per-user browse budget on it would throttle real list reads.
         */
        get: operations["count_new_people_submissions_survey_new_people_submissions_count_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/new-people/submissions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List New People Submissions
         * @description Pending submissions, oldest first, with possible matches. Audit-logged
         *     like the survey review queue (the rows carry submitted PII).
         */
        get: operations["list_new_people_submissions_survey_new_people_submissions_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/new-people/submissions/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Bulk Reject New People Submissions
         * @description Reject many at once (1-500 ids). Each pending one is purged like a single
         *     reject; ids that are not pending are skipped. One audit row with the count.
         *
         *     No path collision with ``/{submission_id}/reject``: that one has an extra
         *     segment, so ``/submissions/reject`` can never be read as an id.
         */
        post: operations["bulk_reject_new_people_submissions_survey_new_people_submissions_reject_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/new-people/submissions/{submission_id}/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Preview New People Merge
         * @description What a MERGE into ``alumni_id`` would change, and which of those changes
         *     would replace populated data. 404 when the submission is not pending or the
         *     record does not exist or is archived. Audit-logged: it shows the record's
         *     current values.
         */
        get: operations["preview_new_people_merge_survey_new_people_submissions__submission_id__preview_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/new-people/submissions/{submission_id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Approve New People Submission
         * @description Create a record from the submission, or apply it to an existing one.
         *
         *     404 when it is not pending; 409 when ``submitted_at`` does not match the
         *     row (it changed since the reviewer opened it).
         */
        post: operations["approve_new_people_submission_survey_new_people_submissions__submission_id__approve_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/new-people/submissions/{submission_id}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reject New People Submission
         * @description Refuse it. The held answers are purged; an audit row (no PII) remains.
         */
        post: operations["reject_new_people_submission_survey_new_people_submissions__submission_id__reject_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/new-people/invite": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Invite New People
         * @description Email the shared survey link to the pasted addresses (one email each).
         *
         *     * 422: nothing to send to, or more than 50 unique addresses.
         *     * 409: the link is off; the send does not fit the shared Resend budget
         *       (nothing is sent, never a partial send); or a survey send holds the
         *       shared send lock.
         *     * 502: Resend did not accept the batch. Nothing was sent and nothing is
         *       recorded.
         *     * 200 with ``sent=0`` when every address was skipped.
         *
         *     One audit row per send with the COUNTS only, never an address.
         */
        post: operations["invite_new_people_survey_new_people_invite_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaign-history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Campaign History
         * @description Every survey campaign, newest graduation year and newest cycle first.
         *
         *     ``live`` campaigns (each year's current cycle) are computed on this read with
         *     the Progress table's rules; past ones were frozen when their cycle ended.
         */
        get: operations["list_campaign_history_survey_campaign_history_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaign-history/{campaign_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update Campaign Label
         * @description Rename a campaign (engineer only). An empty label restores the default.
         */
        patch: operations["update_campaign_label_survey_campaign_history__campaign_id__patch"];
        trace?: never;
    };
    "/survey/campaign-groups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Campaign Groups
         * @description Every campaign group with its campaigns and totals (engineer only).
         */
        get: operations["list_campaign_groups_survey_campaign_groups_get"];
        put?: never;
        /** Create Campaign Group */
        post: operations["create_campaign_group_survey_campaign_groups_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaign-groups/progress": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Campaign Group Progress
         * @description Every campaign group, newest first, each as a Campaign Progress table:
         *     one row per campaign plus an "All years" total (read-only; progress viewers,
         *     students included). Live campaigns are computed with the Progress table's
         *     own code; past ones are as saved when their cycle ended.
         */
        get: operations["list_campaign_group_progress_survey_campaign_groups_progress_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaign-rounds/progress": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Campaign Round Progress
         * @description Previous campaigns, one round per day a cycle ended (newest first), each
         *     as a Campaign Progress table: one row per year plus an "All years" total
         *     (read-only; progress viewers, students included). Rows are as saved when
         *     their cycle ended; columns a pre-full-freeze row lacked are filled in once,
         *     as of that freeze, by the Progress table's own code.
         */
        get: operations["list_campaign_round_progress_survey_campaign_rounds_progress_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaign-groups/{group_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Delete Campaign Group
         * @description Delete a group. The campaigns in it are not touched.
         */
        delete: operations["delete_campaign_group_survey_campaign_groups__group_id__delete"];
        options?: never;
        head?: never;
        /** Rename Campaign Group */
        patch: operations["rename_campaign_group_survey_campaign_groups__group_id__patch"];
        trace?: never;
    };
    "/survey/campaign-groups/{group_id}/campaigns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Add Campaign To Group */
        post: operations["add_campaign_to_group_survey_campaign_groups__group_id__campaigns_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/survey/campaign-groups/{group_id}/campaigns/{campaign_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove Campaign From Group */
        delete: operations["remove_campaign_from_group_survey_campaign_groups__group_id__campaigns__campaign_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Root
         * @description Root endpoint — basic service identification.
         */
        get: operations["root__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * ActiveSessionPage
         * @description A page of live sessions, OLDEST FIRST, with the total for pagination.
         *
         *     Oldest-first is the opposite of the neighbouring log endpoints and is
         *     deliberate: the row that matters is the one that has been open for five
         *     weeks, so it must not be paged past.
         */
        ActiveSessionPage: {
            /** Items */
            items: components["schemas"]["ActiveSessionRow"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
        };
        /**
         * ActiveSessionRow
         * @description One live Supabase session.
         *
         *     ``user_id``/``roles`` come from OUR ``users`` table via the auth id; both are
         *     null/empty for a Supabase auth identity with no application user row, which
         *     is shown rather than hidden because a live session on one is an anomaly worth
         *     seeing. ``age_seconds`` is measured from ``created_at`` and is the number the
         *     screen exists to surface; ``idle_seconds`` runs from ``last_active_at``
         *     (the newest of created / updated / last-refreshed).
         *
         *     ``is_current`` marks the caller's OWN session, so revoking it can be
         *     presented as the deliberate act it is. ``is_account_active_session`` says
         *     whether this is the session our API currently honours for that account
         *     (``users.active_session_id``) — a false here means #147 is already rejecting
         *     it even though Supabase would still refresh it.
         */
        ActiveSessionRow: {
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
            /** User Id */
            user_id: number | null;
            /** Email */
            email: string | null;
            /**
             * Roles
             * @default []
             */
            roles: string[];
            /** Account Active */
            account_active: boolean;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Last Active At
             * Format: date-time
             */
            last_active_at: string;
            /** Refreshed At */
            refreshed_at: string | null;
            /** Age Seconds */
            age_seconds: number;
            /** Idle Seconds */
            idle_seconds: number;
            /** Is Current */
            is_current: boolean;
            /** Is Account Active Session */
            is_account_active_session: boolean;
        };
        /**
         * ActivityFeed
         * @description Paginated interaction feed for ``GET /dashboard/activity``.
         */
        ActivityFeed: {
            /** Items */
            items: components["schemas"]["InteractionActivity"][];
            /** Types */
            types: string[];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
        };
        /**
         * AdminTaskItem
         * @description A single follow-up task in the cross-alumni admin task list.
         *
         *     Reuses the ``TaskRead`` task fields, plus the owning alumnus's id and display
         *     name so the row can deep-link to the profile. ``assigned_to`` is the
         *     resolved assignee display name (None when unassigned).
         */
        AdminTaskItem: {
            /** Follow Up Task Id */
            follow_up_task_id: number;
            /** Alumni Id */
            alumni_id: number;
            /** Alumni Name */
            alumni_name: string | null;
            /** Task Title */
            task_title: string | null;
            /** Due Date */
            due_date: string | null;
            /** Completed */
            completed: boolean;
            /** Completed At */
            completed_at: string | null;
            /** Task Notes */
            task_notes: string | null;
            /** Assigned To User Id */
            assigned_to_user_id: number | null;
            /** Assigned To */
            assigned_to: string | null;
        };
        /**
         * AdminTaskPage
         * @description A page of cross-alumni follow-up tasks plus the pagination envelope.
         */
        AdminTaskPage: {
            /** Items */
            items: components["schemas"]["AdminTaskItem"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
        };
        /**
         * AlertDeliveryState
         * @description Engineer-console view of the alert-delivery setting.
         *
         *     ``updated_at`` / ``updated_by_email`` are who-and-when for the console only.
         *     The durable record of the change is the audit trail
         *     (``set_alert_delivery_mode``), which survives the actor being deleted.
         */
        AlertDeliveryState: {
            /**
             * Mode
             * @enum {string}
             */
            mode: "slack_only" | "slack_and_email";
            /** Updated At */
            updated_at: string | null;
            /** Updated By Email */
            updated_by_email: string | null;
            /**
             * Slack Configured
             * @default false
             */
            slack_configured: boolean;
            /**
             * Email Configured
             * @default false
             */
            email_configured: boolean;
        };
        /**
         * AlertDeliveryUpdate
         * @description Set the delivery mode. ``extra="forbid"`` so a typo'd field is a 422
         *     rather than a silently ignored no-op on a control somebody just changed.
         */
        AlertDeliveryUpdate: {
            /**
             * Mode
             * @enum {string}
             */
            mode: "slack_only" | "slack_and_email";
        };
        /**
         * AlertTemplateList
         * @description Every editable message, in the order the console shows them.
         */
        AlertTemplateList: {
            /** Items */
            items: components["schemas"]["AlertTemplateRow"][];
        };
        /**
         * AlertTemplatePlaceholder
         * @description One ``{name}`` a template may use, with what it means and an example.
         *
         *     The console shows these next to the field, which is the only way an owner
         *     editing a sentence can know what he is allowed to say. ``example`` is what
         *     drives the live preview.
         */
        AlertTemplatePlaceholder: {
            /** Name */
            name: string;
            /** Description */
            description: string;
            /** Example */
            example: string;
        };
        /**
         * AlertTemplateRow
         * @description One editable message: its default wording, its current wording, and how
         *     the current wording renders.
         *
         *     ``default_body`` is always sent, so the console can show what "reset" would
         *     restore without asking a second time — and so "customised" is visible as a
         *     difference rather than as a claim.
         *
         *     ⚠️ ``placeholders`` IS THE COMPLETE LIST OF FACTS THIS MESSAGE CAN CARRY.
         *     There is no placeholder for an attempted email address and there never will
         *     be: they are unverified strings a stranger typed, some belong to real people,
         *     and a list of them in a Slack channel is an enumeration oracle. See
         *     ``app/services/alert_templates.py``.
         */
        AlertTemplateRow: {
            /** Key */
            key: string;
            /** Label */
            label: string;
            /** Description */
            description: string;
            /** Default Body */
            default_body: string;
            /** Body */
            body: string;
            /** Customized */
            customized: boolean;
            /** Preview */
            preview: string;
            /** Placeholders */
            placeholders: components["schemas"]["AlertTemplatePlaceholder"][];
            /** Max Chars */
            max_chars: number;
            /** Updated At */
            updated_at: string | null;
            /** Updated By User Id */
            updated_by_user_id: number | null;
        };
        /**
         * AlertTemplateUpdate
         * @description New wording for one message.
         *
         *     ``extra="forbid"`` so a typo'd field is a 422 rather than a silent no-op that
         *     looks like a successful save. The real validation — length, control
         *     characters, which placeholders are allowed — lives in
         *     ``alert_templates.validate_body`` and is applied at RENDER time as well, so a
         *     row that arrives some other way is held to the same rules.
         */
        AlertTemplateUpdate: {
            /** Body */
            body: string;
        };
        /**
         * AlertTestResult
         * @description What a test alert actually did, per channel.
         *
         *     ⚠️ CONFIGURED AND DELIVERED ARE SEPARATE FIELDS ON PURPOSE. "Nothing arrived"
         *     has two very different causes -- the channel has no webhook, or it has one and
         *     the send failed -- and a single boolean cannot tell them apart. Reporting both
         *     is the entire reason this endpoint is more useful than watching a channel.
         */
        AlertTestResult: {
            /** Purpose */
            purpose: string;
            /** Slack Configured */
            slack_configured: boolean;
            /** Slack Delivered */
            slack_delivered: boolean;
            /** Email Configured */
            email_configured: boolean;
            /** Email Delivered */
            email_delivered: boolean;
            /** Fell Back To Error Channel */
            fell_back_to_error_channel: boolean;
        };
        /**
         * AlumniCreateFull
         * @description Create payload: required core fields plus optional nested sections.
         *
         *     Core validation (``_require_identifier``, name/id/year/linkedin rules) is
         *     inherited unchanged from ``AlumniCreate``. The nested sections are written
         *     by the service only when they contain at least one non-empty value.
         */
        AlumniCreateFull: {
            /** Byu Id */
            byu_id: string | null;
            /** Mst Id */
            mst_id: string | null;
            /** Net Id */
            net_id: string | null;
            /** First Name */
            first_name: string | null;
            /** Middle Name */
            middle_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Preferred First Name */
            preferred_first_name: string | null;
            /** Birth Name */
            birth_name: string | null;
            /** Gender */
            gender: string | null;
            /** Birth Year */
            birth_year: number | null;
            /** Birth Date */
            birth_date: string | null;
            /** Graduation Year */
            graduation_year: number | null;
            /** Graduation Month */
            graduation_month: number | null;
            /** Graduation Semester */
            graduation_semester: string | null;
            /** Graduation Class */
            graduation_class: number | null;
            /** Finance Program Year */
            finance_program_year: number | null;
            /** Graduate Degree */
            graduate_degree: string | null;
            /** Graduate Graduation Year */
            graduate_graduation_year: number | null;
            /** Citizenship */
            citizenship: string | null;
            /** Marital Status */
            marital_status: string | null;
            /** Home Country */
            home_country: string | null;
            /** Employment Status */
            employment_status: string | null;
            /** Other Designations */
            other_designations: string | null;
            /** Languages */
            languages: string | null;
            /** Survey Completed Date */
            survey_completed_date: string | null;
            /** Profile Updated Date */
            readonly profile_updated_date: string | null;
            /** Profile Updated By */
            profile_updated_by: string | null;
            /** Mba Program */
            mba_program: string | null;
            /** Law School */
            law_school: string | null;
            /** Medical School */
            medical_school: string | null;
            /** Graduate School */
            graduate_school: string | null;
            /** Startup Involvement */
            startup_involvement: string | null;
            /** Advisory Roles */
            advisory_roles: string | null;
            /** Secondary Employment */
            secondary_employment: string | null;
            /** Spouse First Name */
            spouse_first_name: string | null;
            /** Spouse Last Name */
            spouse_last_name: string | null;
            /** Spouse Birth Date */
            spouse_birth_date: string | null;
            /** Spouse Alumni Id */
            spouse_alumni_id: number | null;
            /** Deceased */
            deceased: boolean | null;
            /** Is Alumni */
            is_alumni: boolean | null;
            /** Linkedin Url */
            linkedin_url: string | null;
            /** Notes */
            notes: string | null;
            contact: components["schemas"]["ContactCreate"] | null;
            career: components["schemas"]["CareerCreate"] | null;
            education: components["schemas"]["app__schemas__alumni__EducationCreate"] | null;
            engagement: components["schemas"]["EngagementCreate"] | null;
            former: components["schemas"]["FormerCreate"] | null;
            leadership: components["schemas"]["app__schemas__alumni__LeadershipCreate"] | null;
        };
        /**
         * AlumniExportFilters
         * @description The list view's filter set, as a body model so the export hits exactly the
         *     same population the user is looking at. Every field is optional; unset fields
         *     fall back to ``build_alumni_query``'s defaults. Mirrors the ``GET /alumni``
         *     query parameters one-for-one.
         */
        AlumniExportFilters: {
            /** Q */
            q: string | null;
            /** Net Id */
            net_id: string | null;
            /** First Name */
            first_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Preferred Name */
            preferred_name: string | null;
            /** Email */
            email: string | null;
            /** Graduation Year */
            graduation_year: number | null;
            /** Grad Year Min */
            grad_year_min: number | null;
            /** Grad Year Max */
            grad_year_max: number | null;
            /** Graduation Class Min */
            graduation_class_min: number | null;
            /** Graduation Class Max */
            graduation_class_max: number | null;
            /** Deceased */
            deceased: boolean | null;
            /** Gender */
            gender: string | null;
            /** Industry Group */
            industry_group: string | null;
            /** Employer */
            employer: string[] | null;
            /** Past Employer */
            past_employer: string[] | null;
            /** Industry */
            industry: string[] | null;
            /** Secondary Industry */
            secondary_industry: string[] | null;
            /** Secondary Industry Group */
            secondary_industry_group: string[] | null;
            /**
             * No Secondary Industry
             * @default false
             */
            no_secondary_industry: boolean;
            /** Title */
            title: string[] | null;
            /** Seniority */
            seniority: string[] | null;
            /** Employment Status */
            employment_status: string[] | null;
            /** City */
            city: string[] | null;
            /** State */
            state: string[] | null;
            /** Country */
            country: string[] | null;
            /** Region */
            region: string[] | null;
            /** Past Title */
            past_title: string[] | null;
            /** University */
            university: string[] | null;
            /** Degree */
            degree: string[] | null;
            /** Major */
            major: string[] | null;
            /** Worked In Year */
            worked_in_year: number | null;
            /** Near */
            near: string | null;
            /** Radius */
            radius: number | null;
            /** Tag */
            tag: string[] | null;
            /** Status Label */
            status_label: string[] | null;
            /** Leadership Role */
            leadership_role: string[] | null;
            /** Survey Status */
            survey_status: string[] | null;
            /**
             * Needs Survey
             * @default false
             */
            needs_survey: boolean;
            /** Contacted After */
            contacted_after: string | null;
            /** Contacted Before */
            contacted_before: string | null;
            /**
             * Never Contacted
             * @default false
             */
            never_contacted: boolean;
            /**
             * Attended Event
             * @default false
             */
            attended_event: boolean;
            /** Spoke After */
            spoke_after: string | null;
            /** Spoke Before */
            spoke_before: string | null;
            /**
             * Donor
             * @default false
             */
            donor: boolean;
            /**
             * Mentor Willing
             * @default false
             */
            mentor_willing: boolean;
            /**
             * Guest Speaker Willing
             * @default false
             */
            guest_speaker_willing: boolean;
            /**
             * Cfp
             * @default false
             */
            cfp: boolean;
            /**
             * Cfa
             * @default false
             */
            cfa: boolean;
            /**
             * Cpa
             * @default false
             */
            cpa: boolean;
            /** Designations */
            designations: string[] | null;
            /**
             * Graduate Degree
             * @default false
             */
            graduate_degree: boolean;
            /**
             * Missing Email
             * @default false
             */
            missing_email: boolean;
            /**
             * Missing Employer
             * @default false
             */
            missing_employer: boolean;
            /**
             * Missing Phone
             * @default false
             */
            missing_phone: boolean;
            /**
             * Missing Linkedin
             * @default false
             */
            missing_linkedin: boolean;
            /**
             * Missing Photo
             * @default false
             */
            missing_photo: boolean;
            /**
             * Duplicate
             * @default false
             */
            duplicate: boolean;
            /** Comment Filter */
            comment_filter: ("survey_comment" | "any_note") | null;
            /** Kind */
            kind: ("alumni" | "friend" | "all") | null;
            /** Is Alumni */
            is_alumni: boolean | null;
            /**
             * Include Archived
             * @default false
             */
            include_archived: boolean;
            /**
             * Sort
             * @default name
             */
            sort: string;
        };
        /**
         * AlumniExportRequest
         * @description Body for ``POST /alumni/export``: the chosen column keys (a non-empty
         *     subset of the catalog) and the active filters.
         */
        AlumniExportRequest: {
            /** Columns */
            columns: string[];
            filters?: components["schemas"]["AlumniExportFilters"];
        };
        /**
         * AlumniHistoryChange
         * @description One recorded field change (one ``audit_logs`` row).
         */
        AlumniHistoryChange: {
            /** Audit Id */
            audit_id: number;
            /** Action */
            action: string;
            /** Field */
            field: string | null;
            /** Label */
            label: string | null;
            /** Old */
            old: string | null;
            /** New */
            new: string | null;
            /**
             * Redacted
             * @default false
             */
            redacted: boolean;
        };
        /**
         * AlumniHistoryGroup
         * @description One save: every change written together, under one actor and time.
         */
        AlumniHistoryGroup: {
            /** Group Id */
            group_id: string;
            /** Change Set Id */
            change_set_id: string | null;
            /**
             * At
             * Format: date-time
             */
            at: string;
            /** Actor Name */
            actor_name: string | null;
            /** Source */
            source: ("manual" | "import" | "survey") | null;
            /** Changes */
            changes: components["schemas"]["AlumniHistoryChange"][];
        };
        /** AlumniHistoryPage */
        AlumniHistoryPage: {
            /** Items */
            items: components["schemas"]["AlumniHistoryGroup"][];
            /** Next Before */
            next_before: string | null;
            /**
             * History Starts
             * Format: date
             */
            history_starts: string;
        };
        /**
         * AlumniHygienePreview
         * @description ``hygiene.build_preview`` output: the cleaned payload, the per-field
         *     changes, soft warnings, and exact-duplicate blockers.
         */
        AlumniHygienePreview: {
            /** Cleaned */
            cleaned: {
                [key: string]: unknown;
            };
            /** Changes */
            changes: components["schemas"]["ImportChange"][];
            /** Warnings */
            warnings: {
                [key: string]: unknown;
            }[];
            /** Blockers */
            blockers: {
                [key: string]: unknown;
            }[];
        };
        /**
         * AlumniImportPreview
         * @description ``POST /alumni/import/preview`` dry-run report.
         */
        AlumniImportPreview: {
            /** Columns Ok */
            columns_ok: boolean;
            /** Header Errors */
            header_errors: string[];
            summary: components["schemas"]["AlumniImportSummary"];
            /** Rows */
            rows: components["schemas"]["AlumniImportRowReport"][];
        };
        /**
         * AlumniImportResult
         * @description ``POST /alumni/import`` commit result.
         */
        AlumniImportResult: {
            /** Imported */
            imported: number;
            /** Skipped */
            skipped: number;
            /** Created Ids */
            created_ids: number[];
            /** Rejects */
            rejects: components["schemas"]["ImportReject"][];
        };
        /** AlumniImportRowReport */
        AlumniImportRowReport: {
            /** Row */
            row: number;
            /** Name */
            name: string | null;
            /** Status */
            status: string;
            /**
             * Changes
             * @default []
             */
            changes: components["schemas"]["ImportChange"][];
            /**
             * Warnings
             * @default []
             */
            warnings: {
                [key: string]: unknown;
            }[];
            /**
             * Blockers
             * @default []
             */
            blockers: {
                [key: string]: unknown;
            }[];
            /** Error */
            error: string | null;
        };
        /** AlumniImportSummary */
        AlumniImportSummary: {
            /** Total */
            total: number;
            /** Importable */
            importable: number;
            /** Rejected */
            rejected: number;
            /** With Warnings */
            with_warnings: number;
            /** Cleaned */
            cleaned: number;
        };
        /**
         * AlumniListItem
         * @description List-row variant: adds the alumnus's current employer + industry (joined
         *     from ``current_employment``) and current city + state (from
         *     ``alumni_contact_info`` — the SAME source the geography map shades by, so the
         *     list and the map agree on a record's location) for the alumni table.
         *     Single-record reads use plain ``AlumniRead``, which omits these.
         */
        AlumniListItem: {
            /** Alumni Id */
            alumni_id: number;
            /** Source Id */
            source_id: number | null;
            /** Byu Id */
            byu_id: string | null;
            /** Mst Id */
            mst_id: string | null;
            /** Net Id */
            net_id: string | null;
            /** First Name */
            first_name: string | null;
            /** Middle Name */
            middle_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Preferred First Name */
            preferred_first_name: string | null;
            /** Birth Name */
            birth_name: string | null;
            /** Gender */
            gender: string | null;
            /** Birth Year */
            birth_year: number | null;
            /** Birth Date */
            birth_date: string | null;
            /** Graduation Year */
            graduation_year: number | null;
            /** Graduation Semester */
            graduation_semester: string | null;
            /** Graduation Class */
            graduation_class: number | null;
            /** Finance Program Year */
            finance_program_year: number | null;
            /** Graduate Degree */
            graduate_degree: string | null;
            /** Graduate Graduation Year */
            graduate_graduation_year: number | null;
            /** Citizenship */
            citizenship: string | null;
            /** Marital Status */
            marital_status: string | null;
            /** Hometown */
            hometown: string | null;
            /** Home Country */
            home_country: string | null;
            /** Employment Status */
            employment_status: string | null;
            /** Other Designations */
            other_designations: string | null;
            /** Survey Completed Date */
            survey_completed_date: string | null;
            /** Profile Updated Date */
            profile_updated_date: string | null;
            /** Profile Updated By */
            profile_updated_by: string | null;
            /** Profile Updated By Name */
            profile_updated_by_name: string | null;
            /** Mba Program */
            mba_program: string | null;
            /** Law School */
            law_school: string | null;
            /** Medical School */
            medical_school: string | null;
            /** Graduate School */
            graduate_school: string | null;
            /** Startup Involvement */
            startup_involvement: string | null;
            /** Advisory Roles */
            advisory_roles: string | null;
            /** Secondary Employment */
            secondary_employment: string | null;
            /** Spouse First Name */
            spouse_first_name: string | null;
            /** Spouse Last Name */
            spouse_last_name: string | null;
            /** Spouse Birth Date */
            spouse_birth_date: string | null;
            /** Spouse Alumni Id */
            spouse_alumni_id: number | null;
            /** Deceased */
            deceased: boolean;
            /**
             * Is Alumni
             * @default true
             */
            is_alumni: boolean;
            /** Linkedin Url */
            linkedin_url: string | null;
            /** Notes */
            notes: string | null;
            /** Archived */
            archived: boolean;
            /** Manually Edited At */
            manually_edited_at: string | null;
            /** Last Imported At */
            last_imported_at: string | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
            /** Current Employer */
            current_employer: string | null;
            /** Current Industry */
            current_industry: string | null;
            /** Current Industry Secondary */
            current_industry_secondary: string | null;
            /** Current City */
            current_city: string | null;
            /** Current State */
            current_state: string | null;
            /**
             * Friend Id
             * @description Visible id of a friend-of-the-program record (#538): ``FRIEND-00042``
             *     for ``alumni_id`` 42 when ``is_alumni`` is false, ``None`` for every
             *     alumnus. Read-only and derived (see ``app.core.friend_id``) -- a client
             *     can never send one. Rides on this base schema so the list row, the
             *     profile read and the write results all carry the same value for the
             *     same record; the CSV export derives its column from the same helper.
             */
            readonly friend_id: string | null;
            /**
             * Employer Display
             * @description What the employer column SHOWS (#536): ``current_employer`` when set,
             *     else the employment status for the non-employed statuses, else null.
             *     Derived from this row's own fields at serialization time, so it can
             *     never disagree with them; the CSV export's "Current employer" column
             *     runs the same function. ``current_employer`` stays the stored value.
             */
            readonly employer_display: string | null;
        };
        /**
         * AlumniLocation
         * @description Interpretation of a natural-language location search (#358).
         *
         *     Returned on ``AlumniPage.location`` only when the list request carried a
         *     ``near`` phrase. ``label`` is a short human string ("Los Angeles, CA within
         *     50 mi"); ``radius_miles`` is the effective radius; ``resolved`` is ``False``
         *     when the phrase couldn't be pinpointed (the list then falls back to the
         *     normal search and the UI shows a soft note).
         */
        AlumniLocation: {
            /** Label */
            label: string;
            /** Radius Miles */
            radius_miles: number | null;
            /**
             * Resolved
             * @default true
             */
            resolved: boolean;
        };
        /**
         * AlumniPage
         * @description A page of alumni plus the pagination envelope.
         */
        AlumniPage: {
            /** Items */
            items: components["schemas"]["AlumniListItem"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
            location: components["schemas"]["AlumniLocation"] | null;
        };
        /** AlumniRead */
        AlumniRead: {
            /** Alumni Id */
            alumni_id: number;
            /** Source Id */
            source_id: number | null;
            /** Byu Id */
            byu_id: string | null;
            /** Mst Id */
            mst_id: string | null;
            /** Net Id */
            net_id: string | null;
            /** First Name */
            first_name: string | null;
            /** Middle Name */
            middle_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Preferred First Name */
            preferred_first_name: string | null;
            /** Birth Name */
            birth_name: string | null;
            /** Gender */
            gender: string | null;
            /** Birth Year */
            birth_year: number | null;
            /** Birth Date */
            birth_date: string | null;
            /** Graduation Year */
            graduation_year: number | null;
            /** Graduation Semester */
            graduation_semester: string | null;
            /** Graduation Class */
            graduation_class: number | null;
            /** Finance Program Year */
            finance_program_year: number | null;
            /** Graduate Degree */
            graduate_degree: string | null;
            /** Graduate Graduation Year */
            graduate_graduation_year: number | null;
            /** Citizenship */
            citizenship: string | null;
            /** Marital Status */
            marital_status: string | null;
            /** Hometown */
            hometown: string | null;
            /** Home Country */
            home_country: string | null;
            /** Employment Status */
            employment_status: string | null;
            /** Other Designations */
            other_designations: string | null;
            /** Survey Completed Date */
            survey_completed_date: string | null;
            /** Profile Updated Date */
            profile_updated_date: string | null;
            /** Profile Updated By */
            profile_updated_by: string | null;
            /** Profile Updated By Name */
            profile_updated_by_name: string | null;
            /** Mba Program */
            mba_program: string | null;
            /** Law School */
            law_school: string | null;
            /** Medical School */
            medical_school: string | null;
            /** Graduate School */
            graduate_school: string | null;
            /** Startup Involvement */
            startup_involvement: string | null;
            /** Advisory Roles */
            advisory_roles: string | null;
            /** Secondary Employment */
            secondary_employment: string | null;
            /** Spouse First Name */
            spouse_first_name: string | null;
            /** Spouse Last Name */
            spouse_last_name: string | null;
            /** Spouse Birth Date */
            spouse_birth_date: string | null;
            /** Spouse Alumni Id */
            spouse_alumni_id: number | null;
            /** Deceased */
            deceased: boolean;
            /**
             * Is Alumni
             * @default true
             */
            is_alumni: boolean;
            /** Linkedin Url */
            linkedin_url: string | null;
            /** Notes */
            notes: string | null;
            /** Archived */
            archived: boolean;
            /** Manually Edited At */
            manually_edited_at: string | null;
            /** Last Imported At */
            last_imported_at: string | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
            /**
             * Friend Id
             * @description Visible id of a friend-of-the-program record (#538): ``FRIEND-00042``
             *     for ``alumni_id`` 42 when ``is_alumni`` is false, ``None`` for every
             *     alumnus. Read-only and derived (see ``app.core.friend_id``) -- a client
             *     can never send one. Rides on this base schema so the list row, the
             *     profile read and the write results all carry the same value for the
             *     same record; the CSV export derives its column from the same helper.
             */
            readonly friend_id: string | null;
        };
        /**
         * AlumniUpdateFieldChange
         * @description One field a matched row would change: ``old`` -> ``new``. ``old``/``new``
         *     are free-form (``Any``) since a cell can hold a string, int, bool, or date.
         */
        AlumniUpdateFieldChange: {
            /** Field */
            field: string;
            /**
             * Section
             * @default core
             */
            section: string;
            /** Old */
            old: unknown;
            /** New */
            new: unknown;
        };
        /**
         * AlumniUpdateFull
         * @description Update payload: optional core fields plus optional nested sections.
         *
         *     Mirrors ``AlumniCreateFull`` so the edit wizard can persist every section.
         *     Core stays all-optional (inherited from ``AlumniUpdate``); each nested
         *     section is upserted by the service only when it carries a non-empty value.
         *     The same section schemas are reused, so industry validation and empty-string
         *     trimming behave identically to create.
         */
        AlumniUpdateFull: {
            /** Byu Id */
            byu_id: string | null;
            /** Mst Id */
            mst_id: string | null;
            /** Net Id */
            net_id: string | null;
            /** First Name */
            first_name: string | null;
            /** Middle Name */
            middle_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Preferred First Name */
            preferred_first_name: string | null;
            /** Birth Name */
            birth_name: string | null;
            /** Gender */
            gender: string | null;
            /** Birth Year */
            birth_year: number | null;
            /** Birth Date */
            birth_date: string | null;
            /** Graduation Year */
            graduation_year: number | null;
            /** Graduation Month */
            graduation_month: number | null;
            /** Graduation Semester */
            graduation_semester: string | null;
            /** Graduation Class */
            graduation_class: number | null;
            /** Finance Program Year */
            finance_program_year: number | null;
            /** Graduate Degree */
            graduate_degree: string | null;
            /** Graduate Graduation Year */
            graduate_graduation_year: number | null;
            /** Citizenship */
            citizenship: string | null;
            /** Marital Status */
            marital_status: string | null;
            /** Home Country */
            home_country: string | null;
            /** Employment Status */
            employment_status: string | null;
            /** Other Designations */
            other_designations: string | null;
            /** Languages */
            languages: string | null;
            /** Survey Completed Date */
            survey_completed_date: string | null;
            /** Profile Updated Date */
            readonly profile_updated_date: string | null;
            /** Profile Updated By */
            profile_updated_by: string | null;
            /** Mba Program */
            mba_program: string | null;
            /** Law School */
            law_school: string | null;
            /** Medical School */
            medical_school: string | null;
            /** Graduate School */
            graduate_school: string | null;
            /** Startup Involvement */
            startup_involvement: string | null;
            /** Advisory Roles */
            advisory_roles: string | null;
            /** Secondary Employment */
            secondary_employment: string | null;
            /** Spouse First Name */
            spouse_first_name: string | null;
            /** Spouse Last Name */
            spouse_last_name: string | null;
            /** Spouse Birth Date */
            spouse_birth_date: string | null;
            /** Spouse Alumni Id */
            spouse_alumni_id: number | null;
            /** Deceased */
            deceased: boolean | null;
            /** Is Alumni */
            is_alumni: boolean | null;
            /** Linkedin Url */
            linkedin_url: string | null;
            /** Notes */
            notes: string | null;
            contact: components["schemas"]["ContactCreate"] | null;
            career: components["schemas"]["CareerCreate"] | null;
            education: components["schemas"]["app__schemas__alumni__EducationCreate"] | null;
            engagement: components["schemas"]["EngagementCreate"] | null;
            /**
             * Archive Previous Role
             * @default false
             */
            archive_previous_role: boolean;
        };
        /**
         * AlumniUpdateManualEditWarning
         * @description Set on a preview row that would overwrite a RECENT manual edit (#420).
         *
         *     A staffer's hand correction stamps ``alumni.manually_edited_at``; a cohort
         *     file built from an older export would silently revert it, looking like any
         *     other field change in the preview. This surfaces those rows so the operator
         *     can check them specifically. It is a WARNING ONLY — the commit still applies
         *     the row unchanged, there is no block, skip, or per-row override.
         *
         *     ``edited_by`` follows the profile's "Profile updated by ..." display rule
         *     rather than a second mechanism of its own, and ``edited_by_source`` says
         *     which rule produced it:
         *       * ``user``    — the app user behind ``profile_updated_by_user_id``, shown
         *         as "First Last" (or their email when the name columns are empty);
         *       * ``sheet``   — no linked user, so the intake sheet's free-text
         *         "Profile Updated By" name;
         *       * ``unknown`` — neither is recorded (an older row, or an edit that came
         *         from an import). ``edited_by`` is null; say we don't know, don't guess.
         */
        AlumniUpdateManualEditWarning: {
            /** Manually Edited At */
            manually_edited_at: string;
            /** Edited By */
            edited_by: string | null;
            /**
             * Edited By Source
             * @default unknown
             */
            edited_by_source: string;
        };
        /**
         * AlumniUpdateNameMismatch
         * @description Set on a matched preview row whose name clearly belongs to someone else
         *     (api#734): the BYU ID / Net ID matched, but the first/last name in the file
         *     does not (rule: ``import_csv.names_clearly_differ``). Unlike
         *     ``overwrites_manual_edit`` this BLOCKS: the commit skips the row unless its
         *     row number is sent in ``apply_anyway_rows``.
         */
        AlumniUpdateNameMismatch: {
            /** File Name */
            file_name: string;
            /** Database Name */
            database_name: string;
        };
        /**
         * AlumniUpdatePreview
         * @description ``POST /alumni/import/update/preview`` dry-run report.
         */
        AlumniUpdatePreview: {
            /** Columns Ok */
            columns_ok: boolean;
            /** Header Errors */
            header_errors: string[];
            /**
             * Ignored Columns
             * @default []
             */
            ignored_columns: string[];
            summary: components["schemas"]["AlumniUpdateSummary"];
            /** Rows */
            rows: components["schemas"]["AlumniUpdateRowReport"][];
        };
        /**
         * AlumniUpdateResult
         * @description ``POST /alumni/import/update`` commit result.
         */
        AlumniUpdateResult: {
            /** Updated */
            updated: number;
            /** Unchanged */
            unchanged: number;
            /** Unmatched */
            unmatched: number;
            /** Errors */
            errors: number;
            /**
             * Skipped Name Mismatch
             * @default 0
             */
            skipped_name_mismatch: number;
            /** Updated Ids */
            updated_ids: number[];
            /** Results */
            results: components["schemas"]["AlumniUpdateRowResult"][];
        };
        /**
         * AlumniUpdateRowReport
         * @description Per-row detail in an update preview.
         *
         *     ``status`` is one of ``update`` (matched, has changes), ``no_changes``
         *     (matched, nothing differs), ``unmatched`` (no active match — not created),
         *     ``unmatched_archived`` (matches only an archived record — not updated), or
         *     ``error`` (mapping/validation failure). ``message`` explains an unmatched
         *     row; ``error`` carries a mapping/validation message.
         */
        AlumniUpdateRowReport: {
            /** Row */
            row: number;
            /** Name */
            name: string | null;
            /** Alumni Id */
            alumni_id: number | null;
            /** Status */
            status: string;
            /**
             * Changes
             * @default []
             */
            changes: components["schemas"]["AlumniUpdateFieldChange"][];
            /** Error */
            error: string | null;
            /** Message */
            message: string | null;
            overwrites_manual_edit: components["schemas"]["AlumniUpdateManualEditWarning"] | null;
            name_mismatch: components["schemas"]["AlumniUpdateNameMismatch"] | null;
        };
        /**
         * AlumniUpdateRowResult
         * @description Per-row outcome in an update commit. ``status`` is ``updated``,
         *     ``unchanged``, ``unmatched``, ``unmatched_archived``,
         *     ``skipped_name_mismatch`` (api#734), or ``error``.
         */
        AlumniUpdateRowResult: {
            /** Row */
            row: number;
            /** Name */
            name: string | null;
            /** Alumni Id */
            alumni_id: number | null;
            /** Status */
            status: string;
            /** Message */
            message: string | null;
        };
        /** AlumniUpdateSummary */
        AlumniUpdateSummary: {
            /** Total */
            total: number;
            /** Matched */
            matched: number;
            /** Unmatched */
            unmatched: number;
            /** With Changes */
            with_changes: number;
            /** Errors */
            errors: number;
            /**
             * Overwrites Manual Edit
             * @default 0
             */
            overwrites_manual_edit: number;
            /**
             * Name Mismatches
             * @default 0
             */
            name_mismatches: number;
        };
        /**
         * AlumniWriteResult
         * @description What POST /alumni and PATCH /alumni/{id} return: the saved record, plus
         *     any soft duplicate warnings the write raised.
         *
         *     A superset of ``AlumniRead``, so every existing consumer of these two
         *     responses keeps working unchanged.
         *
         *     This field exists because the warnings used to be computed on the write path
         *     and then thrown away — only ``/preview`` surfaced them, and the focused edit
         *     forms don't call preview, so renaming an alumnus into an exact name +
         *     graduation-year collision saved silently (#627). Warn-and-continue rather
         *     than block: a rename that genuinely collides is sometimes correct, and it
         *     matches how the rest of this app treats soft warnings.
         */
        AlumniWriteResult: {
            /** Alumni Id */
            alumni_id: number;
            /** Source Id */
            source_id: number | null;
            /** Byu Id */
            byu_id: string | null;
            /** Mst Id */
            mst_id: string | null;
            /** Net Id */
            net_id: string | null;
            /** First Name */
            first_name: string | null;
            /** Middle Name */
            middle_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Preferred First Name */
            preferred_first_name: string | null;
            /** Birth Name */
            birth_name: string | null;
            /** Gender */
            gender: string | null;
            /** Birth Year */
            birth_year: number | null;
            /** Birth Date */
            birth_date: string | null;
            /** Graduation Year */
            graduation_year: number | null;
            /** Graduation Semester */
            graduation_semester: string | null;
            /** Graduation Class */
            graduation_class: number | null;
            /** Finance Program Year */
            finance_program_year: number | null;
            /** Graduate Degree */
            graduate_degree: string | null;
            /** Graduate Graduation Year */
            graduate_graduation_year: number | null;
            /** Citizenship */
            citizenship: string | null;
            /** Marital Status */
            marital_status: string | null;
            /** Hometown */
            hometown: string | null;
            /** Home Country */
            home_country: string | null;
            /** Employment Status */
            employment_status: string | null;
            /** Other Designations */
            other_designations: string | null;
            /** Survey Completed Date */
            survey_completed_date: string | null;
            /** Profile Updated Date */
            profile_updated_date: string | null;
            /** Profile Updated By */
            profile_updated_by: string | null;
            /** Profile Updated By Name */
            profile_updated_by_name: string | null;
            /** Mba Program */
            mba_program: string | null;
            /** Law School */
            law_school: string | null;
            /** Medical School */
            medical_school: string | null;
            /** Graduate School */
            graduate_school: string | null;
            /** Startup Involvement */
            startup_involvement: string | null;
            /** Advisory Roles */
            advisory_roles: string | null;
            /** Secondary Employment */
            secondary_employment: string | null;
            /** Spouse First Name */
            spouse_first_name: string | null;
            /** Spouse Last Name */
            spouse_last_name: string | null;
            /** Spouse Birth Date */
            spouse_birth_date: string | null;
            /** Spouse Alumni Id */
            spouse_alumni_id: number | null;
            /** Deceased */
            deceased: boolean;
            /**
             * Is Alumni
             * @default true
             */
            is_alumni: boolean;
            /** Linkedin Url */
            linkedin_url: string | null;
            /** Notes */
            notes: string | null;
            /** Archived */
            archived: boolean;
            /** Manually Edited At */
            manually_edited_at: string | null;
            /** Last Imported At */
            last_imported_at: string | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
            /**
             * Duplicate Warnings
             * @default []
             */
            duplicate_warnings: components["schemas"]["DuplicateWarning"][];
            /**
             * Friend Id
             * @description Visible id of a friend-of-the-program record (#538): ``FRIEND-00042``
             *     for ``alumni_id`` 42 when ``is_alumni`` is false, ``None`` for every
             *     alumnus. Read-only and derived (see ``app.core.friend_id``) -- a client
             *     can never send one. Rides on this base schema so the list row, the
             *     profile read and the write results all carry the same value for the
             *     same record; the CSV export derives its column from the same helper.
             */
            readonly friend_id: string | null;
        };
        /** AttachmentRead */
        AttachmentRead: {
            /** Attachment Id */
            attachment_id: number;
            /** File Name */
            file_name: string;
            /** File Type */
            file_type: string | null;
            /** Attachment Notes */
            attachment_notes: string | null;
            /**
             * Uploaded At
             * Format: date-time
             */
            uploaded_at: string;
            /** Uploaded By */
            uploaded_by: string | null;
        };
        /**
         * AttendeeApplyItem
         * @description Per-approval outcome. ``status`` is ``added``, ``already_attending``
         *     (idempotent no-op — re-running the same file never double-adds),
         *     ``not_found`` (unknown or archived alumnus), or ``net_id_mismatch`` (the
         *     approval carried a ``net_id`` the record does not have — nothing written).
         */
        AttendeeApplyItem: {
            /** Alumni Id */
            alumni_id: number;
            /** Row */
            row: number | null;
            /** Status */
            status: string;
            /** Name */
            name: string | null;
            /** Message */
            message: string | null;
        };
        /**
         * AttendeeApplyResult
         * @description ``POST /events/{event_id}/attendees/match/approve`` result.
         */
        AttendeeApplyResult: {
            /** Event Id */
            event_id: number;
            /** Added */
            added: number;
            /** Already Attending */
            already_attending: number;
            /** Not Found */
            not_found: number;
            /**
             * Net Id Mismatch
             * @default 0
             */
            net_id_mismatch: number;
            /**
             * Items
             * @default []
             */
            items: components["schemas"]["AttendeeApplyItem"][];
        };
        /**
         * AttendeeApproval
         * @description One match to record. ``alumni_id`` is the record the reviewer PICKED —
         *     for an ambiguous row that is a real choice between candidates, and the
         *     server re-validates it (exists, not archived) before writing.
         *
         *     ``net_id`` is set ONLY for a Net ID row the preview reported
         *     ``auto_confirmed`` (#537): the server re-verifies that the record's Net ID
         *     equals it (normalised) before writing and labels the audit entry as a Net
         *     ID match instead of a human approval; a mismatch is reported
         *     ``net_id_mismatch`` and nothing is written. It is never a way to approve a
         *     row that the preview only proposed.
         */
        AttendeeApproval: {
            /** Alumni Id */
            alumni_id: number;
            /** Row */
            row: number | null;
            /** Net Id */
            net_id: string | null;
            /** Attendance Status */
            attendance_status: string | null;
            /** Notes */
            notes: string | null;
        };
        /**
         * AttendeeApprovalRequest
         * @description ``POST /events/{event_id}/attendees/match/approve`` body.
         *
         *     There is deliberately no "approve everything above X% confidence" option:
         *     the client can only send ids a human ticked, plus the ``auto_confirmed``
         *     Net ID rows the preview reported (each with its ``net_id``).
         */
        AttendeeApprovalRequest: {
            /** Approvals */
            approvals: components["schemas"]["AttendeeApproval"][];
        };
        /**
         * AttendeeCreate
         * @description Body for adding an attendee to an event (full_access). ``extra='forbid'``
         *     rejects unknown keys; ``alumni_id`` is required; ``attendance_status`` is an
         *     optional free-text label capped at 100 chars (blank collapses to None);
         *     ``notes`` is optional free-text (per-attendance notes, #181) capped at 10000
         *     chars (blank collapses to None), matching the ``attendance_notes`` the bulk
         *     importer writes.
         */
        AttendeeCreate: {
            /** Alumni Id */
            alumni_id: number;
            /** Attendance Status */
            attendance_status?: string | null;
            /** Notes */
            notes?: string | null;
        };
        /**
         * AttendeeFriendItem
         * @description Per-row outcome of creating a friend from a no-match row. ``status`` is
         *     one of:
         *
         *     * ``created`` — a new friend record; ``alumni_id`` + ``friend_id`` are its
         *       ids.
         *     * ``reused`` — an EXISTING friend (from any event) matched this row on
         *       email, or on name + employer when the row has no email (#538), and was
         *       attached to this event instead of a twin being created; ``alumni_id`` +
         *       ``friend_id`` name the record so the UI can say "linked existing friend
         *       FRIEND-00042".
         *     * ``skipped`` — nothing to do: the person is already on this event's
         *       roster (a re-post of the same file, or a second row for the same person
         *       in one file).
         *     * ``existing_alumnus`` — the row's email belongs to a real ALUMNUS, so no
         *       friend was created and nothing was attached; ``is_existing_alumnus`` is
         *       true and ``alumni_id`` is the alumnus. Staff should match the row
         *       instead.
         *     * ``rejected`` — the create path refused it (e.g. an exact duplicate).
         */
        AttendeeFriendItem: {
            /** Row */
            row: number;
            /** Name */
            name: string;
            /** Status */
            status: string;
            /** Alumni Id */
            alumni_id: number | null;
            /** Friend Id */
            friend_id: string | null;
            /**
             * Is Existing Alumnus
             * @default false
             */
            is_existing_alumnus: boolean;
            /** Message */
            message: string | null;
        };
        /**
         * AttendeeFriendResult
         * @description ``POST /events/{event_id}/attendees/match/friends`` result. Every created
         *     or reused friend is ALSO attached to the event, so the operator never has to
         *     make two passes (``attached`` = created + reused).
         */
        AttendeeFriendResult: {
            /** Event Id */
            event_id: number;
            /** Created */
            created: number;
            /** Attached */
            attached: number;
            /** Rejected */
            rejected: number;
            /**
             * Skipped
             * @default 0
             */
            skipped: number;
            /**
             * Reused
             * @default 0
             */
            reused: number;
            /**
             * Existing Alumni
             * @default 0
             */
            existing_alumni: number;
            /**
             * Items
             * @default []
             */
            items: components["schemas"]["AttendeeFriendItem"][];
            /**
             * Header Errors
             * @default []
             */
            header_errors: string[];
        };
        /**
         * AttendeeMatchAttendee
         * @description The attendee AS THE FILE DESCRIBES THEM, echoed beside the candidates so
         *     the reviewer compares like with like.
         */
        AttendeeMatchAttendee: {
            /** Name */
            name: string;
            /** First Name */
            first_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Maiden Name */
            maiden_name: string | null;
            /** Email */
            email: string | null;
            /** Net Id */
            net_id: string | null;
            /** Company */
            company: string | null;
            /** Title */
            title: string | null;
            /** Graduation Year */
            graduation_year: number | null;
        };
        /**
         * AttendeeMatchCandidate
         * @description One proposed alumnus for one attendee row.
         *
         *     Carries enough context to DECIDE (name, grad year, employer, title, work
         *     city/state, net id, emails) plus ``evidence`` — the human-readable reasons
         *     this record was proposed, including the ones that argue against it (an
         *     employer that differs is listed too). ``score``/``confidence`` rank
         *     candidates; they never authorise an automatic write.
         *
         *     ``tier`` is ``netid`` (#537, exact identifier; ``confidence`` is then
         *     ``certain``), ``email``, ``name`` or ``name_company``. ``corroborated`` is
         *     only meaningful on a ``netid`` candidate: whether the file's email or name
         *     ALSO agrees with the record.
         */
        AttendeeMatchCandidate: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** First Name */
            first_name: string | null;
            /** Middle Name */
            middle_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Preferred First Name */
            preferred_first_name: string | null;
            /** Birth Name */
            birth_name: string | null;
            /** Net Id */
            net_id: string | null;
            /** Graduation Year */
            graduation_year: number | null;
            /**
             * Is Alumni
             * @default true
             */
            is_alumni: boolean;
            /** Employer */
            employer: string | null;
            /** Title */
            title: string | null;
            /** City */
            city: string | null;
            /** State */
            state: string | null;
            /** Personal Email */
            personal_email: string | null;
            /** Work Email */
            work_email: string | null;
            /** Tier */
            tier: string;
            /** Score */
            score: number;
            /** Confidence */
            confidence: string;
            /**
             * Corroborated
             * @default false
             */
            corroborated: boolean;
            /**
             * Evidence
             * @default []
             */
            evidence: string[];
            /**
             * Already Attending
             * @default false
             */
            already_attending: boolean;
        };
        /**
         * AttendeeMatchEventEcho
         * @description The event the upload is scoped to — there is always an obvious
         *     "attending what?" answer (Jake, 2026-08-04).
         */
        AttendeeMatchEventEcho: {
            /** Event Id */
            event_id: number;
            /** Event Name */
            event_name: string;
            /** Event Date */
            event_date: string | null;
        };
        /**
         * AttendeeMatchPreview
         * @description ``POST /events/{event_id}/attendees/match/preview`` — a DRY RUN.
         *
         *     ``ignored_columns`` are the file's columns that map to no DB field. They are
         *     dropped, reported, and never an error (Jake, 2026-08-04).
         */
        AttendeeMatchPreview: {
            /** Columns Ok */
            columns_ok: boolean;
            /**
             * Header Errors
             * @default []
             */
            header_errors: string[];
            /**
             * Ignored Columns
             * @default []
             */
            ignored_columns: string[];
            event: components["schemas"]["AttendeeMatchEventEcho"] | null;
            summary: components["schemas"]["AttendeeMatchSummary"];
            /**
             * Rows
             * @default []
             */
            rows: components["schemas"]["AttendeeMatchRow"][];
            /**
             * Warnings
             * @default []
             */
            warnings: {
                [key: string]: unknown;
            }[];
        };
        /**
         * AttendeeMatchRow
         * @description One row of the uploaded attendee list and what was proposed for it.
         *
         *     ``status``:
         *       * ``matched``    — exactly ONE plausible record. A proposal (written only
         *         when a human approves that specific ``alumni_id``) UNLESS
         *         ``auto_confirmed`` is true: then it is an exact Net ID hit (#537) that
         *         the client applies through the same ``/approve`` call without a human
         *         click, sending the row's ``net_id`` so the server re-verifies it.
         *       * ``ambiguous``  — several plausible records, OR a Net ID that matches one
         *         record while the email / name matches a different one. ALL of them are
         *         in ``candidates``; the top-scoring one is never silently chosen.
         *       * ``no_match``   — nothing plausible on any tier. Eligible for friend
         *         creation.
         *       * ``not_reviewed`` — the review hit its aggregate disclosure budget before
         *         reaching this row. NOT the same as ``no_match``: re-upload the remaining
         *         rows as a smaller file rather than creating friends for them.
         *     ``match_key`` is the key that decided the row: ``netid``, ``email`` or
         *     ``name``. ``reason`` is the one-line Net ID verdict when there is one
         *     (confirmed / contradicted / unknown Net ID fell through to email + name).
         *     ``friend_eligible`` is true only when the row failed EVERY tier — never
         *     merely because it lacks a Net ID (that would duplicate an alum matched on
         *     email or name). ``friend_fields`` lists the DB fields a friend record built
         *     from this row would carry, so "create a friend" is not a black box.
         */
        AttendeeMatchRow: {
            /** Row */
            row: number;
            /** Status */
            status: string;
            attendee: components["schemas"]["AttendeeMatchAttendee"];
            /** Match Key */
            match_key: string;
            /**
             * Auto Confirmed
             * @default false
             */
            auto_confirmed: boolean;
            /** Reason */
            reason: string | null;
            /**
             * Candidates
             * @default []
             */
            candidates: components["schemas"]["AttendeeMatchCandidate"][];
            /**
             * Warnings
             * @default []
             */
            warnings: string[];
            /**
             * Friend Eligible
             * @default false
             */
            friend_eligible: boolean;
            /**
             * Friend Fields
             * @default []
             */
            friend_fields: string[];
        };
        /**
         * AttendeeMatchSummary
         * @description ``not_reviewed`` counts rows the review deliberately stopped short of:
         *     one preview may surface at most ``MAX_CANDIDATES_TOTAL`` alumni records, and
         *     saying "not reviewed" is honest where "no match" would read as "she isn't in
         *     the database" and invite a duplicate friend record.
         */
        AttendeeMatchSummary: {
            /** Total Rows */
            total_rows: number;
            /** Matched */
            matched: number;
            /**
             * Auto Confirmed
             * @default 0
             */
            auto_confirmed: number;
            /** Ambiguous */
            ambiguous: number;
            /** No Match */
            no_match: number;
            /**
             * Not Reviewed
             * @default 0
             */
            not_reviewed: number;
            /** Already Attending */
            already_attending: number;
        };
        /**
         * AttendeeRead
         * @description One row of an event's attendee roster (view access). ``notes`` surfaces the
         *     per-attendance ``attendance_notes`` (#181) — previously write-only "dark data"
         *     set by the bulk importer with no read path.
         */
        AttendeeRead: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Graduation Year */
            graduation_year: number | null;
            /** Attendance Status */
            attendance_status: string | null;
            /** Notes */
            notes: string | null;
        };
        /** AuditEntryRead */
        AuditEntryRead: {
            /** Audit Log Id */
            audit_log_id: number;
            /** Action Type */
            action_type: string;
            /** Field Name */
            field_name: string | null;
            /** Old Value */
            old_value: string | null;
            /** New Value */
            new_value: string | null;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /** Performed By */
            performed_by: string | null;
        };
        /**
         * AuthenticatedUser
         * @description Verified identity extracted from a Supabase access token.
         *
         *     `token_role` is the raw role claim from the JWT. It is informational only
         *     and must NOT drive authorization — roles are resolved from the database.
         */
        AuthenticatedUser: {
            /** Auth User Id */
            auth_user_id: string;
            /** Email */
            email: string | null;
            /** Token Role */
            token_role: string | null;
            /** Session Id */
            session_id: string | null;
        };
        /**
         * BirthdayRow
         * @description One alumnus with a birthday this month (``GET /dashboard/birthdays``).
         *     Only the recurring month+day is exposed — never the birth year (FERPA).
         */
        BirthdayRow: {
            /** Id */
            id: number;
            /** First Name */
            first_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Current Employer */
            current_employer: string | null;
            /** Employer Display */
            employer_display: string | null;
            /** Graduation Year */
            graduation_year: number | null;
            /** Birth Month */
            birth_month: number | null;
            /** Birth Day */
            birth_day: number | null;
        };
        /** Body_commit_conference_alumni_conference_import_alumni_post */
        Body_commit_conference_alumni_conference_import_alumni_post: {
            /** File */
            file: string;
            /** Apply Anyway Rows */
            apply_anyway_rows?: string | null;
        };
        /** Body_commit_conference_friends_conference_import_friends_post */
        Body_commit_conference_friends_conference_import_friends_post: {
            /** File */
            file: string;
        };
        /** Body_create_attendee_friends_events__event_id__attendees_match_friends_post */
        Body_create_attendee_friends_events__event_id__attendees_match_friends_post: {
            /** File */
            file: string;
            /** Rows */
            rows: string;
        };
        /** Body_import_alumni_alumni_import_post */
        Body_import_alumni_alumni_import_post: {
            /** File */
            file: string;
        };
        /** Body_import_donations_commit_donations_import_post */
        Body_import_donations_commit_donations_import_post: {
            /** File */
            file: string;
        };
        /** Body_import_events_commit_events_import_post */
        Body_import_events_commit_events_import_post: {
            /** File */
            file: string;
            /** Event Name */
            event_name: string;
            /** Event Date */
            event_date?: string | null;
            /** Event Type */
            event_type?: string | null;
            /** Event Location */
            event_location?: string | null;
            /** Event Notes */
            event_notes?: string | null;
        };
        /** Body_preview_attendee_match_events__event_id__attendees_match_preview_post */
        Body_preview_attendee_match_events__event_id__attendees_match_preview_post: {
            /** File */
            file: string;
        };
        /** Body_preview_attendee_sheet_events__event_id__attendees_sheet_preview_post */
        Body_preview_attendee_sheet_events__event_id__attendees_sheet_preview_post: {
            /** File */
            file: string;
        };
        /** Body_preview_conference_alumni_conference_import_alumni_preview_post */
        Body_preview_conference_alumni_conference_import_alumni_preview_post: {
            /** File */
            file: string;
        };
        /** Body_preview_conference_friends_conference_import_friends_preview_post */
        Body_preview_conference_friends_conference_import_friends_preview_post: {
            /** File */
            file: string;
        };
        /** Body_preview_import_alumni_alumni_import_preview_post */
        Body_preview_import_alumni_alumni_import_preview_post: {
            /** File */
            file: string;
        };
        /** Body_preview_import_donations_donations_import_preview_post */
        Body_preview_import_donations_donations_import_preview_post: {
            /** File */
            file: string;
        };
        /** Body_preview_import_events_events_import_preview_post */
        Body_preview_import_events_events_import_preview_post: {
            /** File */
            file: string;
            /** Event Name */
            event_name: string;
            /** Event Date */
            event_date?: string | null;
            /** Event Type */
            event_type?: string | null;
            /** Event Location */
            event_location?: string | null;
            /** Event Notes */
            event_notes?: string | null;
        };
        /** Body_preview_update_import_alumni_alumni_import_update_preview_post */
        Body_preview_update_import_alumni_alumni_import_update_preview_post: {
            /** File */
            file: string;
        };
        /** Body_survey_submit_photo_survey_respond__token__photo_post */
        Body_survey_submit_photo_survey_respond__token__photo_post: {
            /** Survey Response Id */
            survey_response_id: number;
            /** Photo */
            photo: string;
        };
        /** Body_update_import_alumni_alumni_import_update_post */
        Body_update_import_alumni_alumni_import_update_post: {
            /** File */
            file: string;
            /** Apply Anyway Rows */
            apply_anyway_rows?: string | null;
        };
        /** Body_upload_headshot_alumni__alumni_id__headshot_put */
        Body_upload_headshot_alumni__alumni_id__headshot_put: {
            /** File */
            file: string;
        };
        /** Breakdown */
        Breakdown: {
            /** Dimension */
            dimension: string;
            /** Title */
            title: string;
            /** Items */
            items: components["schemas"]["BreakdownItem"][];
        };
        /** BreakdownItem */
        BreakdownItem: {
            /** Key */
            key: string;
            /** Label */
            label: string;
            /** Sublabel */
            sublabel: string | null;
            /** Count */
            count: number;
        };
        /**
         * CapabilityInfo
         * @description One capability row in the matrix — code plus UI-facing copy.
         *
         *     ``assignable`` is False for the engineer meta-capability, which the editor
         *     renders locked to the engineer (it cannot be granted to another role).
         */
        CapabilityInfo: {
            /** Code */
            code: string;
            /** Label */
            label: string;
            /** Description */
            description: string;
            /** Assignable */
            assignable: boolean;
        };
        /** CareerCreate */
        CareerCreate: {
            /** Current Employer */
            current_employer?: string | null;
            /** Current Title */
            current_title?: string | null;
            /** Current Industry */
            current_industry?: string | null;
            /** Current Industry Secondary */
            current_industry_secondary?: string | null;
            /** Current City */
            current_city?: string | null;
            /** Current State */
            current_state?: string | null;
            /** Current Country */
            current_country?: string | null;
            /** Current Zip */
            current_zip?: string | null;
            /** Seniority Level */
            seniority_level?: string | null;
        };
        /** CityAlumniRow */
        CityAlumniRow: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Graduation Year */
            graduation_year: number | null;
            /** Current Employer */
            current_employer: string | null;
            /** Employer Display */
            employer_display: string | null;
        };
        /** CityCount */
        CityCount: {
            /** City */
            city: string;
            /** Count */
            count: number;
        };
        /** CityDetail */
        CityDetail: {
            /** State */
            state: string;
            /** State Name */
            state_name: string;
            /** City */
            city: string;
            /** Alumni Count */
            alumni_count: number;
            /** Employers */
            employers: components["schemas"]["EmployerCount"][];
            /** Industries */
            industries: components["schemas"]["IndustryCount"][];
            /** By Graduation Year */
            by_graduation_year: components["schemas"]["YearCount"][];
            /** Alumni */
            alumni: components["schemas"]["CityAlumniRow"][];
        };
        /**
         * ConferenceAlumniItem
         * @description Per-row outcome. ``status``: ``added``, ``added_anyway`` (a name
         *     mismatch the operator ticked), ``skipped_name_mismatch``,
         *     ``unknown_net_id``, ``already_attending``, ``duplicate`` or ``error``.
         */
        ConferenceAlumniItem: {
            /** Row */
            row: number;
            /** Net Id */
            net_id: string | null;
            /** Name */
            name: string | null;
            /** Conference */
            conference: string;
            /** Status */
            status: string;
            /** Alumni Id */
            alumni_id: number | null;
            /** Event Id */
            event_id: number | null;
            /** Message */
            message: string | null;
        };
        /**
         * ConferenceAlumniPreview
         * @description ``POST /conference-import/alumni/preview`` — a DRY RUN, nothing written.
         */
        ConferenceAlumniPreview: {
            /** Columns Ok */
            columns_ok: boolean;
            /**
             * Header Errors
             * @default []
             */
            header_errors: string[];
            /**
             * Ignored Columns
             * @default []
             */
            ignored_columns: string[];
            summary: components["schemas"]["ConferenceAlumniSummary"];
            /**
             * Conferences
             * @default []
             */
            conferences: components["schemas"]["ConferenceGroup"][];
            /**
             * Rows
             * @default []
             */
            rows: components["schemas"]["ConferenceAlumniRow"][];
        };
        /**
         * ConferenceAlumniResult
         * @description ``POST /conference-import/alumni`` result. ``added`` includes
         *     ``added_anyway``. ``imported`` is false (with ``error``) only when the
         *     whole write failed and nothing was saved.
         */
        ConferenceAlumniResult: {
            /** Imported */
            imported: boolean;
            /** Error */
            error: string | null;
            /** Added */
            added: number;
            /** Added Anyway */
            added_anyway: number;
            /** Skipped Name Mismatch */
            skipped_name_mismatch: number;
            /** Unknown Net Ids */
            unknown_net_ids: number;
            /** Already Attending */
            already_attending: number;
            /** Duplicates */
            duplicates: number;
            /** Errors */
            errors: number;
            /** Events Created */
            events_created: number;
            /**
             * Events
             * @default []
             */
            events: components["schemas"]["ConferenceEventResult"][];
            /**
             * Items
             * @default []
             */
            items: components["schemas"]["ConferenceAlumniItem"][];
            /**
             * Header Errors
             * @default []
             */
            header_errors: string[];
        };
        /**
         * ConferenceAlumniRow
         * @description One file row. ``status``: ``ready``, ``name_mismatch`` (Net ID matched,
         *     name clearly differs: skipped unless "Apply anyway" is ticked for this row),
         *     ``unknown_net_id`` (skipped), ``already_attending``, ``duplicate`` (same
         *     person + same conference earlier in the file) or ``error``.
         *     ``file_name`` is the name as the file spells it; ``database_name`` the
         *     stored name of the matched record.
         */
        ConferenceAlumniRow: {
            /** Row */
            row: number;
            /** Net Id */
            net_id: string | null;
            /** First Name */
            first_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Conference */
            conference: string;
            /** Status */
            status: string;
            /** Alumni Id */
            alumni_id: number | null;
            /** File Name */
            file_name: string | null;
            /** Database Name */
            database_name: string | null;
            /** Message */
            message: string | null;
        };
        /** ConferenceAlumniSummary */
        ConferenceAlumniSummary: {
            /** Total Rows */
            total_rows: number;
            /** Ready */
            ready: number;
            /** Name Mismatches */
            name_mismatches: number;
            /** Unknown Net Ids */
            unknown_net_ids: number;
            /** Already Attending */
            already_attending: number;
            /** Duplicates */
            duplicates: number;
            /** Errors */
            errors: number;
            /** Conferences */
            conferences: number;
            /** New Conferences */
            new_conferences: number;
        };
        /**
         * ConferenceAttendedRead
         * @description One line of the profile's "Conferences" list (api#741 / api#742).
         *
         *     One entry per conference ATTENDANCE row, never collapsed: two different
         *     conference events that share a name and date are two lines. A conference
         *     is an attended event whose type or name contains "conference" (the
         *     conference imports create their events with type "Conference").
         */
        ConferenceAttendedRead: {
            /** Event Id */
            event_id: number;
            /** Event Name */
            event_name: string;
            /** Event Date */
            event_date: string | null;
        };
        /**
         * ConferenceEventResult
         * @description An event the commit wrote attendees to.
         */
        ConferenceEventResult: {
            /** Event Id */
            event_id: number;
            /** Event Name */
            event_name: string;
            /** Created */
            created: boolean;
            /** Attendees Added */
            attendees_added: number;
        };
        /**
         * ConferenceFriendItem
         * @description Per-row outcome. ``status``: ``created``, ``linked`` (an existing friend,
         *     or the friend an earlier row created), ``already_attending``,
         *     ``duplicate``, ``existing_alumnus`` or ``rejected``.
         */
        ConferenceFriendItem: {
            /** Row */
            row: number;
            /** Name */
            name: string;
            /** Conference */
            conference: string;
            /** Status */
            status: string;
            /** Alumni Id */
            alumni_id: number | null;
            /** Friend Id */
            friend_id: string | null;
            /** Event Id */
            event_id: number | null;
            /** Message */
            message: string | null;
        };
        /**
         * ConferenceFriendPreview
         * @description ``POST /conference-import/friends/preview`` — a DRY RUN, nothing written.
         */
        ConferenceFriendPreview: {
            /** Columns Ok */
            columns_ok: boolean;
            /**
             * Header Errors
             * @default []
             */
            header_errors: string[];
            /**
             * Ignored Columns
             * @default []
             */
            ignored_columns: string[];
            summary: components["schemas"]["ConferenceFriendSummary"];
            /**
             * Conferences
             * @default []
             */
            conferences: components["schemas"]["ConferenceGroup"][];
            /**
             * Rows
             * @default []
             */
            rows: components["schemas"]["ConferenceFriendRow"][];
        };
        /**
         * ConferenceFriendResult
         * @description ``POST /conference-import/friends`` result.
         */
        ConferenceFriendResult: {
            /** Created */
            created: number;
            /** Linked */
            linked: number;
            /** Already Attending */
            already_attending: number;
            /** Duplicates */
            duplicates: number;
            /** Existing Alumni */
            existing_alumni: number;
            /** Rejected */
            rejected: number;
            /** Events Created */
            events_created: number;
            /**
             * Events
             * @default []
             */
            events: components["schemas"]["ConferenceEventResult"][];
            /**
             * Items
             * @default []
             */
            items: components["schemas"]["ConferenceFriendItem"][];
            /**
             * Header Errors
             * @default []
             */
            header_errors: string[];
        };
        /**
         * ConferenceFriendRow
         * @description One file row. ``status``: ``new_friend`` (``same_as_row`` set when an
         *     earlier row creates the same person), ``existing_friend`` (matched on full
         *     name + email or phone; ``friend_alumni_id`` / ``friend_id`` name it),
         *     ``already_attending``, ``duplicate``, ``existing_alumnus`` (the email
         *     belongs to an alumni record — no friend is created) or ``error`` (missing
         *     name / contact method / conference, or an invalid value).
         */
        ConferenceFriendRow: {
            /** Row */
            row: number;
            /** Name */
            name: string;
            /** First Name */
            first_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Email */
            email: string | null;
            /** Phone */
            phone: string | null;
            /** Linkedin Url */
            linkedin_url: string | null;
            /** Conference */
            conference: string;
            /** Status */
            status: string;
            /** Friend Alumni Id */
            friend_alumni_id: number | null;
            /** Friend Id */
            friend_id: string | null;
            /** Same As Row */
            same_as_row: number | null;
            /** Message */
            message: string | null;
        };
        /** ConferenceFriendSummary */
        ConferenceFriendSummary: {
            /** Total Rows */
            total_rows: number;
            /** New Friends */
            new_friends: number;
            /** Existing Friends */
            existing_friends: number;
            /** Already Attending */
            already_attending: number;
            /** Duplicates */
            duplicates: number;
            /** Existing Alumni */
            existing_alumni: number;
            /** Rejected */
            rejected: number;
            /** Conferences */
            conferences: number;
            /** New Conferences */
            new_conferences: number;
        };
        /**
         * ConferenceGroup
         * @description One distinct Conference value in the file. ``event_id`` is the existing
         *     event it will be added to (``event_exists``), or null when the import will
         *     create it. ``attendees`` counts the rows that will be ADDED to it as the
         *     file stands (for the alumni import, name-mismatch rows are NOT counted:
         *     they only go in when "Apply anyway" is ticked).
         */
        ConferenceGroup: {
            /** Conference */
            conference: string;
            /** Event Id */
            event_id: number | null;
            /** Event Exists */
            event_exists: boolean;
            /** Attendees */
            attendees: number;
        };
        /** ContactCreate */
        ContactCreate: {
            /** Personal Email */
            personal_email?: string | null;
            /** Work Email */
            work_email?: string | null;
            /** Phone */
            phone?: string | null;
            /** Address Line 1 */
            address_line_1?: string | null;
            /** Address Line 2 */
            address_line_2?: string | null;
            /** City */
            city?: string | null;
            /** State */
            state?: string | null;
            /** Zip */
            zip?: string | null;
            /** Country */
            country?: string | null;
            /** Region */
            region?: string | null;
            /** Preferred Contact Method */
            preferred_contact_method?: string | null;
            /** Best Contact */
            best_contact?: string | null;
        };
        /** ContactRead */
        ContactRead: {
            /** Contact Info Id */
            contact_info_id: number;
            /** Personal Email */
            personal_email: string | null;
            /** Work Email */
            work_email: string | null;
            /** Phone */
            phone: string | null;
            /** Address Line 1 */
            address_line_1: string | null;
            /** Address Line 2 */
            address_line_2: string | null;
            /** City */
            city: string | null;
            /** State */
            state: string | null;
            /** Zip */
            zip: string | null;
            /** Country */
            country: string | null;
            /** Region */
            region: string | null;
            /** Preferred Contact Method */
            preferred_contact_method: string | null;
            /** Best Contact */
            best_contact: string | null;
        };
        /**
         * CountryCount
         * @description Per-country alumni count for the world map (international alumni only).
         */
        CountryCount: {
            /** Country */
            country: string;
            /** Alumni Count */
            alumni_count: number;
        };
        /**
         * CountryDetail
         * @description Aggregate drill-down for one country (world-view country click-through).
         *
         *     No cities (international city data isn't populated) — count + top employers /
         *     industries + grad-year histogram, mirroring ``StateDetail``.
         */
        CountryDetail: {
            /** Country */
            country: string;
            /** Alumni Count */
            alumni_count: number;
            /** Employers */
            employers: components["schemas"]["EmployerCount"][];
            /** Industries */
            industries: components["schemas"]["IndustryCount"][];
            /** By Graduation Year */
            by_graduation_year: components["schemas"]["YearCount"][];
        };
        /**
         * CountyCount
         * @description Per-county alumni count for the national county choropleth.
         *
         *     ``county_fips`` is the 5-digit FIPS code (matching the us-atlas county ids
         *     the map renders).
         */
        CountyCount: {
            /** County Fips */
            county_fips: string;
            /** Count */
            count: number;
        };
        /**
         * CreateUserRequest
         * @description Provision a new login user. ``role_name`` accepts any known role; WHICH
         *     role the creator may actually assign is enforced in the handler by the
         *     privilege-ceiling guard (an actor can only create a user at or below their
         *     own tier) — mirroring the assign-role endpoint, so a super_admin still can't
         *     bootstrap an engineer above their own tier. An unknown role is a 422; names
         *     follow the alumni NAME rules (≤100 chars). ``extra='forbid'`` rejects unknown
         *     keys.
         */
        CreateUserRequest: {
            /** Email */
            email: string;
            /** First Name */
            first_name?: string | null;
            /** Last Name */
            last_name?: string | null;
            /** @default view_only */
            role_name: components["schemas"]["RoleName"];
        };
        /**
         * CreateUserResponse
         * @description The created user plus the one-time temporary password (shown exactly once,
         *     like the reset flow). The password is NEVER persisted or audited.
         */
        CreateUserResponse: {
            /** User Id */
            user_id: number;
            /** Email */
            email: string;
            /** First Name */
            first_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Active */
            active: boolean;
            /** Roles */
            roles: string[];
            /** Temp Password */
            temp_password: string;
        };
        /** CurrentCareerRead */
        CurrentCareerRead: {
            /** Current Employment Id */
            current_employment_id: number;
            /** Current Employer */
            current_employer: string | null;
            /** Current Title */
            current_title: string | null;
            /** Current Industry */
            current_industry: string | null;
            /** Current Industry Secondary */
            current_industry_secondary: string | null;
            /** Current City */
            current_city: string | null;
            /** Current State */
            current_state: string | null;
            /** Current Country */
            current_country: string | null;
            /** Current Zip */
            current_zip: string | null;
            /** Seniority Level */
            seniority_level: string | null;
            /** Last Verified At */
            last_verified_at: string | null;
        };
        /**
         * CustomEngagementCreate
         * @description Add a custom engagement to an alum's Engagement history (api#744).
         *
         *     A free-text ``label`` (e.g. "Case competition host") plus the ``month``
         *     (1-12) and ``year`` it happened. All three are required.
         */
        CustomEngagementCreate: {
            /** Label */
            label: string;
            /** Month */
            month: number;
            /** Year */
            year: number;
        };
        /**
         * CustomEngagementRead
         * @description One custom engagement (api#744). The profile collapses rows with the
         *     same label (case-insensitive) into one chip whose hover lists every
         *     month/year.
         *
         *     ``can_delete`` is resolved for the CALLER: their own rows always, anyone's
         *     with ``alumni.edit`` -- the same rule as deleting an interaction. The
         *     author is never disclosed (no user id, no name).
         */
        CustomEngagementRead: {
            /** Custom Engagement Id */
            custom_engagement_id: number;
            /** Label */
            label: string;
            /** Month */
            month: number;
            /** Year */
            year: number;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Can Delete
             * @default false
             */
            can_delete: boolean;
        };
        /** DBHealthResponse */
        DBHealthResponse: {
            /** Status */
            status: string;
            /** Database */
            database: string;
        };
        /**
         * DashboardEmployerCount
         * @description One employer bucket in the top-employers distribution.
         */
        DashboardEmployerCount: {
            /** Employer */
            employer: string;
            /** Count */
            count: number;
        };
        /**
         * DashboardGradYearCount
         * @description One graduation-year bucket in the cohort distribution.
         */
        DashboardGradYearCount: {
            /** Year */
            year: number;
            /** Count */
            count: number;
        };
        /**
         * DashboardIndustryBreakdown
         * @description Industry breakdown for the dashboard wheel (#351/#352/#353).
         *
         *     ``industries`` covers EVERY canonical finance industry (from the controlled
         *     vocab) — including ones with a count of 0 — so the legend can list them all.
         *     ``other`` (the catch-all "Other" vocab value + any non-canonical value) and
         *     ``unknown`` (active alumni with NO industry on file) are SEPARATE buckets,
         *     distinct from each other. ``graduate_student`` (#294) is likewise its own
         *     bucket — alumni whose current industry is "Graduate Student" — split out of
         *     ``other`` so the dashboard can show it as its own bar. "Military" (#608) gets
         *     NO such bucket — Jake kept the chart about finance sectors, so it folds into
         *     ``other`` like any other non-wheel value.
         */
        DashboardIndustryBreakdown: {
            /** Industries */
            industries: components["schemas"]["DashboardIndustryCount"][];
            /** Other */
            other: number;
            /** Unknown */
            unknown: number;
            /** Graduate Student */
            graduate_student: number;
        };
        /**
         * DashboardIndustryCount
         * @description One finance-industry bucket in the industry breakdown (#353).
         */
        DashboardIndustryCount: {
            /** Industry */
            industry: string;
            /** Count */
            count: number;
        };
        /**
         * DashboardStateCount
         * @description One state bucket in the by-state distribution.
         *
         *     ``state`` is the CANONICAL FULL state name ("Utah", "District of Columbia") —
         *     never a 2-letter code and never a non-US region. The stored column is free
         *     text; the query folds it before grouping (#754), so a record entered as "UT"
         *     and one entered as "Utah" land in this one bucket.
         */
        DashboardStateCount: {
            /** State */
            state: string;
            /** Count */
            count: number;
        };
        /**
         * DashboardSummary
         * @description KPIs + distributions for ``GET /dashboard/summary`` (aggregate counts
         *     only; no per-alumnus identity).
         */
        DashboardSummary: {
            /** Total Alumni */
            total_alumni: number;
            /** Archived */
            archived: number;
            /** Deceased */
            deceased: number;
            /** Missing Email */
            missing_email: number;
            /** Missing Employer */
            missing_employer: number;
            /** Contacted This Month */
            contacted_this_month: number;
            /** Alumni Edited This Month */
            alumni_edited_this_month: number;
            /** Alumni Edited This Year */
            alumni_edited_this_year: number;
            /** Distinct Employers */
            distinct_employers: number;
            /** Employer States */
            employer_states: number;
            /** Employer Countries */
            employer_countries: number;
            /** Not Contacted 6Mo */
            not_contacted_6mo: number;
            /** Not Contacted 12Mo */
            not_contacted_12mo: number;
            /** Not Contacted 24Mo */
            not_contacted_24mo: number;
            /** Upcoming Follow Ups */
            upcoming_follow_ups: number;
            /** Duplicate Count */
            duplicate_count: number;
            /** Attended Event This Month */
            attended_event_this_month: number;
            /** Upcoming Events */
            upcoming_events: number;
            /** Events This Month */
            events_this_month: number;
            /** Guest Speakers This Month */
            guest_speakers_this_month: number;
            /** Piff Donors */
            piff_donors: number;
            /** Willing Mentors */
            willing_mentors: number;
            /** By Graduation Year */
            by_graduation_year: components["schemas"]["DashboardGradYearCount"][];
            /** Top Employers */
            top_employers: components["schemas"]["DashboardEmployerCount"][];
            /** By State */
            by_state: components["schemas"]["DashboardStateCount"][];
            industry_breakdown: components["schemas"]["DashboardIndustryBreakdown"];
        };
        /**
         * DataQuality
         * @description Data-quality alert counts for ``GET /dashboard/data-quality``.
         */
        DataQuality: {
            /** Total Alumni */
            total_alumni: number;
            /** Complete Alumni */
            complete_alumni: number;
            /** Missing Email */
            missing_email: number;
            /** Missing Employer */
            missing_employer: number;
            /** Missing Phone */
            missing_phone: number;
            /** Missing Linkedin */
            missing_linkedin: number;
            /** Missing Photo */
            missing_photo: number | null;
            /** Duplicate Count */
            duplicate_count: number;
        };
        /**
         * DeleteUserResponse
         * @description Confirmation of a permanent user deletion (the row is gone, so there is
         *     nothing left to serialize). The deleted user's id + email are echoed back so
         *     the UI can confirm exactly which account was removed.
         */
        DeleteUserResponse: {
            /** Deleted */
            deleted: boolean;
            /** User Id */
            user_id: number;
            /** Email */
            email: string;
        };
        /**
         * DonationCreate
         * @description Body for adding a donation to an alumnus (super_admin). ``extra='forbid'``
         *     rejects unknown keys. ``amount`` is required and non-negative; ``year`` is
         *     required; ``month`` is optional (1-12); ``notes`` is optional free text.
         */
        DonationCreate: {
            /** Amount */
            amount: number | string;
            /** Year */
            year: number;
            /** Month */
            month?: number | null;
            /** Notes */
            notes?: string | null;
        };
        /**
         * DonationImportPreview
         * @description ``POST /donations/import/preview`` dry-run report.
         */
        DonationImportPreview: {
            /** Columns Ok */
            columns_ok: boolean;
            /** Header Errors */
            header_errors: string[];
            summary: components["schemas"]["DonationImportSummary"];
            /** Rows */
            rows: components["schemas"]["DonationImportRowReport"][];
        };
        /**
         * DonationImportResult
         * @description ``POST /donations/import`` commit result.
         */
        DonationImportResult: {
            /** Imported */
            imported: number;
            /** Skipped */
            skipped: number;
            /** Rejects */
            rejects: components["schemas"]["ImportReject"][];
        };
        /** DonationImportRowReport */
        DonationImportRowReport: {
            /** Row */
            row: number;
            /** Mstid */
            mstid: string | null;
            /** Name */
            name: string | null;
            /** Match Method */
            match_method: string | null;
            /** Month */
            month: number | null;
            /** Year */
            year: number | null;
            /** Amount */
            amount: number | null;
            /** Alumni Id */
            alumni_id: number | null;
            /** Status */
            status: string;
            /**
             * Blockers
             * @default []
             */
            blockers: {
                [key: string]: unknown;
            }[];
            /**
             * Warnings
             * @default []
             */
            warnings: {
                [key: string]: unknown;
            }[];
        };
        /** DonationImportSummary */
        DonationImportSummary: {
            /** Total */
            total: number;
            /** Importable */
            importable: number;
            /** Rejected */
            rejected: number;
        };
        /**
         * DonationUpdate
         * @description Partial update of a donation (super_admin). Every field optional; only the
         *     keys sent are applied. Reuses ``DonationCreate``'s validators.
         */
        DonationUpdate: {
            /** Amount */
            amount?: number | string | null;
            /** Year */
            year?: number | null;
            /** Month */
            month?: number | null;
            /** Notes */
            notes?: string | null;
        };
        /**
         * DuplicateWarning
         * @description One soft duplicate warning raised by a create or update (#627).
         *
         *     ``code`` is ``possible_duplicate`` (same first + last name and graduation
         *     year as a live record) or ``duplicate_archived`` (the BYU/Net ID matches an
         *     archived record). Neither blocks the write — exact ID collisions are what
         *     409, and two alumni genuinely can share a name and a year.
         */
        DuplicateWarning: {
            /** Code */
            code: string;
            /** Message */
            message: string;
            /** Alumni Id */
            alumni_id: number | null;
        };
        /** EducationRead */
        EducationRead: {
            /** Education Id */
            education_id: number;
            /** University */
            university: string | null;
            /** College */
            college: string | null;
            /** Department */
            department: string | null;
            /** Degree */
            degree: string | null;
            /** Major */
            major: string | null;
            /** Degree Status */
            degree_status: string | null;
            /** Degree Year */
            degree_year: number | null;
        };
        /**
         * EducationUpdate
         * @description Edit fields on an existing education entry (all optional, same shape).
         */
        EducationUpdate: {
            /** University */
            university?: string | null;
            /** College */
            college?: string | null;
            /** Department */
            department?: string | null;
            /** Degree */
            degree?: string | null;
            /** Major */
            major?: string | null;
            /** Degree Status */
            degree_status?: string | null;
            /** Degree Year */
            degree_year?: number | null;
        };
        /** EmployerCount */
        EmployerCount: {
            /** Employer */
            employer: string;
            /** Count */
            count: number;
        };
        /**
         * EmploymentHistoryCreate
         * @description Add a prior role to an alumnus's employment history (Employment panel).
         */
        EmploymentHistoryCreate: {
            /** Employer Name */
            employer_name: string;
            /** Employment Title */
            employment_title?: string | null;
            /** Employment Industry */
            employment_industry?: string | null;
            /** City */
            city?: string | null;
            /** State */
            state?: string | null;
            /** Start Year */
            start_year?: number | null;
            /** End Year */
            end_year?: number | null;
            /**
             * Is Current
             * @default false
             */
            is_current: boolean;
        };
        /** EmploymentHistoryRead */
        EmploymentHistoryRead: {
            /** Employment History Id */
            employment_history_id: number;
            /** Employer Name */
            employer_name: string | null;
            /** Employment Title */
            employment_title: string | null;
            /** Employment Industry */
            employment_industry: string | null;
            /** City */
            city: string | null;
            /** State */
            state: string | null;
            /** Start Year */
            start_year: number | null;
            /** End Year */
            end_year: number | null;
            /** Is Current */
            is_current: boolean;
        };
        /**
         * EmploymentHistoryUpdate
         * @description Edit fields on an existing employment-history row (all optional).
         */
        EmploymentHistoryUpdate: {
            /** Employer Name */
            employer_name?: string | null;
            /** Employment Title */
            employment_title?: string | null;
            /** Employment Industry */
            employment_industry?: string | null;
            /** City */
            city?: string | null;
            /** State */
            state?: string | null;
            /** Start Year */
            start_year?: number | null;
            /** End Year */
            end_year?: number | null;
            /** Is Current */
            is_current?: boolean | null;
        };
        /** EngagementCreate */
        EngagementCreate: {
            /**
             * Nettrek Host Willing
             * @default false
             */
            nettrek_host_willing: boolean;
            /**
             * Finance Conference Willing
             * @default false
             */
            finance_conference_willing: boolean;
            /**
             * Mentor Willing
             * @default false
             */
            mentor_willing: boolean;
            /**
             * Company Event Sponsor Willing
             * @default false
             */
            company_event_sponsor_willing: boolean;
            /**
             * Guest Speaker Willing
             * @default false
             */
            guest_speaker_willing: boolean;
            /**
             * Help At Event Willing
             * @default false
             */
            help_at_event_willing: boolean;
            /**
             * Case Competition Host Willing
             * @default false
             */
            case_competition_host_willing: boolean;
            /**
             * Women In Finance Mentor Willing
             * @default false
             */
            women_in_finance_mentor_willing: boolean;
            /**
             * Hired Finance Intern
             * @default false
             */
            hired_finance_intern: boolean;
            /**
             * Hired Finance Full Time
             * @default false
             */
            hired_finance_full_time: boolean;
            /**
             * Piff Donor
             * @default false
             */
            piff_donor: boolean;
            /** Cfp Designation */
            cfp_designation?: string | null;
            /** Cfa Designation */
            cfa_designation?: string | null;
            /** Cpa Designation */
            cpa_designation?: string | null;
            /** Engagement Notes */
            engagement_notes?: string | null;
        };
        /**
         * EngagementHistoryItem
         * @description One chip in the profile's "Engagement history" row (api#715).
         *
         *     DERIVED at read time, never stored: one item per distinct interaction type
         *     (``kind == "interaction"``, label = the type, e.g. "Coffee chat") and one per
         *     event attended (``kind == "event"``, label = event name + year, e.g.
         *     "NetTrek NYC 2026"). Deleting the interaction or the attendance row removes
         *     the chip on the next read. ``dates`` (newest first) are what the chip's
         *     hover shows; an interaction logged without a date contributes none.
         *
         *     Carries nothing beyond what ``interactions`` / ``events`` already disclose to
         *     the same caller (type, date, event name) -- no notes, no logger.
         */
        EngagementHistoryItem: {
            /**
             * Kind
             * @enum {string}
             */
            kind: "interaction" | "event";
            /** Label */
            label: string;
            /**
             * Dates
             * @default []
             */
            dates: string[];
        };
        /** EngagementNoteRead */
        EngagementNoteRead: {
            /** Engagement Id */
            engagement_id: number;
            /** Engagement Interest Type */
            engagement_interest_type: string | null;
            /** Engagement Notes */
            engagement_notes: string | null;
        };
        /**
         * EngineerActionPage
         * @description A page of engineer actions, newest first, with the total for pagination.
         */
        EngineerActionPage: {
            /** Items */
            items: components["schemas"]["EngineerActionRow"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
        };
        /**
         * EngineerActionRow
         * @description One recorded engineer action for the super_admin oversight view.
         *     ``actor_user_id`` is null once the engineer has been deleted; ``actor_email``
         *     is the snapshot taken at write time, so the row still shows who acted.
         */
        EngineerActionRow: {
            /** Engineer Action Log Id */
            engineer_action_log_id: number;
            /** Actor User Id */
            actor_user_id: number | null;
            /** Actor Email */
            actor_email: string | null;
            /** Action Type */
            action_type: string;
            /** Entity Type */
            entity_type: string;
            /** Entity Id */
            entity_id: number | null;
            /** Field Name */
            field_name: string | null;
            /** Old Value */
            old_value: string | null;
            /** New Value */
            new_value: string | null;
            /**
             * Occurred At
             * Format: date-time
             */
            occurred_at: string;
        };
        /** ErrorBody */
        ErrorBody: {
            /** Code */
            code: string;
            /** Message */
            message: string;
        };
        /**
         * ErrorResponse
         * @description Matches the project-wide error envelope.
         *
         *     {"error": {"code": "...", "message": "..."}}
         */
        ErrorResponse: {
            error: components["schemas"]["ErrorBody"];
        };
        /**
         * EventAttendanceCreate
         * @description Mark an alumnus as an attendee of an existing event.
         */
        EventAttendanceCreate: {
            /** Event Id */
            event_id: number;
            /** Attendance Status */
            attendance_status?: string | null;
        };
        /** EventAttendedRead */
        EventAttendedRead: {
            /** Event Id */
            event_id: number;
            /** Event Name */
            event_name: string;
            /** Event Type */
            event_type: string | null;
            /** Event Date */
            event_date: string | null;
            /** Event Location */
            event_location: string | null;
            /** Attendance Status */
            attendance_status: string | null;
        };
        /**
         * EventCreate
         * @description Client-editable fields for creating an event. ``extra='forbid'`` rejects
         *     unknown keys; ``event_name`` is required, non-empty, and at most 255 chars.
         *     ``event_date`` is REQUIRED (M4) — a missing date is a 422, never a dateless
         *     event. ``event_type``/``event_location`` are capped at 255 chars and
         *     ``event_notes`` at 10000 chars.
         *
         *     Note: ``event_type`` stays OPTIONAL — it's free text with no enforced
         *     controlled vocabulary at the schema layer, and bulk-imported events may
         *     legitimately have no type; requiring it would reject valid data.
         */
        EventCreate: {
            /** Event Name */
            event_name: string;
            /** Event Type */
            event_type?: string | null;
            /**
             * Event Date
             * Format: date
             */
            event_date: string;
            /** Event Location */
            event_location?: string | null;
            /** Event Notes */
            event_notes?: string | null;
            /** Keynote Speaker */
            keynote_speaker?: string | null;
        };
        /** EventImportAttendee */
        EventImportAttendee: {
            /** Row */
            row: number;
            /** Net Id */
            net_id: string | null;
            /** Name */
            name: string | null;
            /** Notes */
            notes: string | null;
            /** Matched */
            matched: boolean;
            /** Alumni Id */
            alumni_id: number | null;
        };
        /**
         * EventImportEventMeta
         * @description The event identity entered in the wizard (echoed back in the report).
         */
        EventImportEventMeta: {
            /** Event Name */
            event_name: string | null;
            /** Event Date */
            event_date: string | null;
            /** Event Type */
            event_type: string | null;
            /** Event Location */
            event_location: string | null;
            /** Event Notes */
            event_notes: string | null;
        };
        /**
         * EventImportPreview
         * @description ``POST /events/import/preview`` dry-run report.
         */
        EventImportPreview: {
            /** Columns Ok */
            columns_ok: boolean;
            /** Header Errors */
            header_errors: string[];
            event: components["schemas"]["EventImportEventMeta"];
            /** Importable */
            importable: boolean;
            /** Event Errors */
            event_errors: {
                [key: string]: unknown;
            }[];
            summary: components["schemas"]["EventImportSummary"];
            /** Attendees */
            attendees: components["schemas"]["EventImportAttendee"][];
            /** Warnings */
            warnings: {
                [key: string]: unknown;
            }[];
        };
        /**
         * EventImportResult
         * @description ``POST /events/import`` commit result.
         */
        EventImportResult: {
            /** Imported */
            imported: boolean;
            /** Event Id */
            event_id: number | null;
            /** Imported Attendees */
            imported_attendees: number;
            /** Unmatched */
            unmatched: components["schemas"]["EventImportUnmatched"][];
            /** Event Error */
            event_error: string | null;
        };
        /** EventImportSummary */
        EventImportSummary: {
            /** Total Rows */
            total_rows: number;
            /** Attendees Matched */
            attendees_matched: number;
            /** Attendees Unmatched */
            attendees_unmatched: number;
        };
        /** EventImportUnmatched */
        EventImportUnmatched: {
            /** Row */
            row: number;
            /** Net Id */
            net_id: string | null;
            /** Name */
            name: string | null;
        };
        /**
         * EventParticipationRow
         * @description One event with its attendee count
         *     (``GET /dashboard/event-participation``).
         */
        EventParticipationRow: {
            /** Event Id */
            event_id: number;
            /** Event Name */
            event_name: string | null;
            /** Event Type */
            event_type: string | null;
            /** Event Date */
            event_date: string | null;
            /** Participant Count */
            participant_count: number;
        };
        /**
         * EventUpdate
         * @description Partial update of an event's client-editable fields (full_access). Every
         *     field is optional; only the keys actually sent are applied. Reuses
         *     ``EventCreate``'s validators (non-empty / length caps), but ``event_name``
         *     may be omitted — only an explicitly provided blank name is rejected.
         */
        EventUpdate: {
            /** Event Name */
            event_name?: string | null;
            /** Event Type */
            event_type?: string | null;
            /** Event Date */
            event_date?: string | null;
            /** Event Location */
            event_location?: string | null;
            /** Event Notes */
            event_notes?: string | null;
            /** Keynote Speaker */
            keynote_speaker?: string | null;
        };
        /**
         * ExportColumn
         * @description One offerable export column: a stable ``key``, a human ``label`` for the
         *     CSV header + the picker, and a ``group`` for sectioning the picker UI.
         */
        ExportColumn: {
            /** Key */
            key: string;
            /** Label */
            label: string;
            /** Group */
            group: string;
        };
        /**
         * ExportColumnCatalog
         * @description The full set of exportable columns plus the default-checked selection.
         */
        ExportColumnCatalog: {
            /** Columns */
            columns: components["schemas"]["ExportColumn"][];
            /** Default Selected */
            default_selected: string[];
        };
        /** FilterOptions */
        FilterOptions: {
            /** Employers */
            employers: string[];
            /** Past Employers */
            past_employers: string[];
            /** Titles */
            titles: string[];
            /** Seniority Levels */
            seniority_levels: string[];
            /** Industries */
            industries: string[];
            /** Secondary Industries */
            secondary_industries: string[];
            /** Employment Statuses */
            employment_statuses: string[];
            /** Cities */
            cities: string[];
            /** States */
            states: string[];
            /** Countries */
            countries: string[];
            /** Regions */
            regions: string[];
            /** Past Titles */
            past_titles: string[];
            /** Universities */
            universities: string[];
            /** Degrees */
            degrees: string[];
            /** Majors */
            majors: string[];
            /** Tags */
            tags: string[];
            /** Status Labels */
            status_labels: string[];
            /** Leadership Roles */
            leadership_roles: string[];
            /** Survey Statuses */
            survey_statuses: string[];
            /** Graduation Years */
            graduation_years: number[];
            /** Graduation Classes */
            graduation_classes: number[];
        };
        /**
         * FollowUpRow
         * @description One open follow-up task in ``GET /dashboard/follow-ups``.
         */
        FollowUpRow: {
            /** Task Id */
            task_id: number;
            /** Alumni Id */
            alumni_id: number;
            /** Alumni Name */
            alumni_name: string;
            /** Title */
            title: string | null;
            /** Due Date */
            due_date: string | null;
            /** Assigned To */
            assigned_to: string | null;
        };
        /**
         * FormerCreate
         * @description A single PRIOR (non-current) role -> one ``employment_history`` row.
         *
         *     max_length mirrors database/schema.sql column widths (see ContactCreate).
         *     The service persists this with ``is_current=False``.
         */
        FormerCreate: {
            /** Employer Name */
            employer_name?: string | null;
            /** Employment Title */
            employment_title?: string | null;
            /** Employment Industry */
            employment_industry?: string | null;
        };
        /** GeoAlumniPage */
        GeoAlumniPage: {
            /** Items */
            items: components["schemas"]["GeoAlumniRow"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
        };
        /** GeoAlumniRow */
        GeoAlumniRow: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** City */
            city: string | null;
            /** Graduation Year */
            graduation_year: number | null;
            /** Current Employer */
            current_employer: string | null;
            /** Current Title */
            current_title: string | null;
            /** Employer Display */
            employer_display: string | null;
        };
        /**
         * GeoOptions
         * @description Filter-dropdown option lists (capped server-side).
         */
        GeoOptions: {
            /** Employers */
            employers: string[];
            /** Cities */
            cities: string[];
            /** Industries */
            industries: string[];
            /** Graduation Years */
            graduation_years: number[];
            /** Regions */
            regions: string[];
            /** Tags */
            tags: string[];
        };
        /** GeoSummary */
        GeoSummary: {
            /** Total Alumni */
            total_alumni: number;
            /** States Represented */
            states_represented: number;
            /** Cities Represented */
            cities_represented: number;
            top_employer: components["schemas"]["EmployerCount"] | null;
            /** Top Employers */
            top_employers: components["schemas"]["EmployerCount"][];
            /** Top Industries */
            top_industries: components["schemas"]["IndustryCount"][];
            /** Top Cities */
            top_cities: components["schemas"]["TopCity"][];
            largest_hub: components["schemas"]["TopCity"] | null;
            options: components["schemas"]["GeoOptions"];
        };
        /**
         * GraduationYearCount
         * @description One graduation year present in the DB + how many eligible alumni it has.
         *     Drives the survey console's year picker.
         */
        GraduationYearCount: {
            /** Graduation Year */
            graduation_year: number;
            /** Total Alumni */
            total_alumni: number;
            /**
             * Responded
             * @default 0
             */
            responded: number;
            /**
             * Unreachable
             * @default 0
             */
            unreachable: number;
            /**
             * Pending Review
             * @default 0
             */
            pending_review: number;
        };
        /** HTTPValidationError */
        HTTPValidationError: {
            /** Detail */
            detail: components["schemas"]["ValidationError"][];
        };
        /**
         * HeadshotBulkConfirmFile
         * @description One file's client-reported upload outcome. ``uploaded`` is the browser's
         *     claim that its direct PUT succeeded — the server re-derives the net_id,
         *     re-resolves the alumnus, and re-validates the landed object regardless, so
         *     this only decides whether an object is worth probing.
         */
        HeadshotBulkConfirmFile: {
            /** Filename */
            filename: string;
            /**
             * Uploaded
             * @default false
             */
            uploaded: boolean;
            /** Message */
            message: string | null;
        };
        /**
         * HeadshotBulkConfirmRequest
         * @description ``POST /alumni/headshots/bulk/confirm`` request: every file in the batch
         *     with the browser's per-file upload outcome.
         */
        HeadshotBulkConfirmRequest: {
            /** Files */
            files: components["schemas"]["HeadshotBulkConfirmFile"][];
        };
        /**
         * HeadshotBulkItem
         * @description Per-file outcome in a bulk headshot import (#401).
         *
         *     ``status`` is one of:
         *       * ``matched``  — net_id resolved to an alumnus and the image was uploaded;
         *       * ``no_match`` — no alumnus has that net_id (nothing uploaded);
         *       * ``invalid``  — bad MIME type, empty file, or over the per-file size cap;
         *       * ``error``    — storage upload failed (transient / service error).
         *     ``net_id`` is the value derived from the file name (basename minus extension),
         *     echoed even when unmatched so the caller can reconcile.
         */
        HeadshotBulkItem: {
            /** Filename */
            filename: string;
            /** Net Id */
            net_id: string | null;
            /** Status */
            status: string;
            /** Message */
            message: string;
        };
        /**
         * HeadshotBulkResult
         * @description ``POST /alumni/headshots/bulk/confirm`` per-file report + tallies.
         */
        HeadshotBulkResult: {
            /** Total */
            total: number;
            /** Matched */
            matched: number;
            /** No Match */
            no_match: number;
            /** Invalid */
            invalid: number;
            /** Errors */
            errors: number;
            /** Items */
            items: components["schemas"]["HeadshotBulkItem"][];
        };
        /**
         * HeadshotBulkUploadRequest
         * @description Filenames the browser wants signed upload URLs for (#595). METADATA ONLY
         *     — image bytes never travel through the function, which is what broke the old
         *     multipart route on Vercel's ~4.5 MB request-body cap.
         */
        HeadshotBulkUploadRequest: {
            /** Filenames */
            filenames: string[];
        };
        /**
         * HeadshotBulkUploadTarget
         * @description Per-filename outcome of minting bulk upload URLs.
         *
         *     ``status`` is one of:
         *       * ``ready``    — the net_id matched an alumnus; PUT the image to
         *         ``upload_url`` (which is scoped SERVER-SIDE to that alumnus's object
         *         key — the browser never chooses a key);
         *       * ``no_match`` — no alumnus has that net_id; nothing to upload;
         *       * ``invalid``  — the file name has no usable net_id or isn't a
         *         JPEG/PNG/WebP by extension.
         *     Only ``ready`` carries an ``upload_url``.
         */
        HeadshotBulkUploadTarget: {
            /** Filename */
            filename: string;
            /** Net Id */
            net_id: string | null;
            /** Status */
            status: string;
            /** Message */
            message: string;
            /** Upload Url */
            upload_url: string | null;
        };
        /**
         * HeadshotBulkUploadUrls
         * @description ``POST /alumni/headshots/bulk/upload-urls`` response.
         */
        HeadshotBulkUploadUrls: {
            /** Targets */
            targets: components["schemas"]["HeadshotBulkUploadTarget"][];
        };
        /**
         * HeadshotUrls
         * @description Signed headshot URLs for a batch of alumni, keyed by ``alumni_id``.
         *
         *     Every requested id is present in ``urls``; the value is ``None`` when the
         *     alumnus has no net ID (the object key) or no image on file. Batching exists
         *     so a roster page costs ONE request instead of one per row — see
         *     ``GET /alumni/headshots/urls``.
         */
        HeadshotUrls: {
            /** Urls */
            urls: {
                [key: string]: string | null;
            };
        };
        /** HealthResponse */
        HealthResponse: {
            /** Status */
            status: string;
            /** Environment */
            environment: string;
            /** Version */
            version: string;
        };
        /**
         * ImportChange
         * @description One field the cleaning step normalized: ``before`` -> ``after``.
         */
        ImportChange: {
            /** Section */
            section: string;
            /** Field */
            field: string;
            /** Label */
            label: string;
            /** Before */
            before: unknown;
            /** After */
            after: unknown;
        };
        /**
         * ImportReject
         * @description One skipped row in a commit result.
         */
        ImportReject: {
            /** Row */
            row: number;
            /** Name */
            name: string | null;
            /** Reason */
            reason: string;
        };
        /** IndustryCount */
        IndustryCount: {
            /** Industry */
            industry: string;
            /** Count */
            count: number;
        };
        /**
         * InteractionActivity
         * @description One interaction row in the activity feed / contacted-this-month list.
         *
         *     Matches ``dashboard._serialize_interaction`` exactly. ``by`` is the actor's
         *     display name (email fallback); ``by_user_id`` their user id — both null when
         *     the actor user was removed. No internal user PK beyond ``by_user_id``.
         */
        InteractionActivity: {
            /** Interaction Id */
            interaction_id: number;
            /** Alumni Id */
            alumni_id: number;
            /** Alumni Name */
            alumni_name: string;
            /** Type */
            type: string | null;
            /** When */
            when: string | null;
            /** By */
            by: string | null;
            /** By User Id */
            by_user_id: number | null;
        };
        /**
         * InteractionCreate
         * @description Log an interaction against an alumni (Interactions tab).
         *
         *     ``interaction_type`` and ``interaction_date_time`` are both REQUIRED (H1) —
         *     an empty payload is a 422, never a silently-defaulted record. The date/time
         *     must not be in the future (H2).
         */
        InteractionCreate: {
            /** Interaction Type */
            interaction_type: string;
            /**
             * Interaction Date Time
             * Format: date-time
             */
            interaction_date_time: string;
            /** Interaction Notes */
            interaction_notes?: string | null;
        };
        /** InteractionRead */
        InteractionRead: {
            /** Interaction Id */
            interaction_id: number;
            /** Interaction Type */
            interaction_type: string | null;
            /** Interaction Date Time */
            interaction_date_time: string | null;
            /** Interaction Notes */
            interaction_notes: string | null;
            /** Logged By */
            logged_by: string | null;
        };
        /**
         * InteractionUpdate
         * @description Edit fields on an existing interaction (all optional).
         */
        InteractionUpdate: {
            /** Interaction Type */
            interaction_type?: string | null;
            /** Interaction Date Time */
            interaction_date_time?: string | null;
            /** Interaction Notes */
            interaction_notes?: string | null;
        };
        /** LeadershipRead */
        LeadershipRead: {
            /** Finance Society Leadership Id */
            finance_society_leadership_id: number;
            /** Leadership Role */
            leadership_role: string;
            /** Role Year */
            role_year: number | null;
        };
        /**
         * LeadershipUpdate
         * @description Edit fields on an existing leadership entry (all optional).
         */
        LeadershipUpdate: {
            /** Leadership Role */
            leadership_role?: string | null;
            /** Role Year */
            role_year?: number | null;
        };
        /**
         * LoginAttackSource
         * @description One source IP rolled up from ``login_failures``, for the Maintenance
         *     page's attack table (#456).
         *
         *     ``attempts`` and ``distinct_emails`` are counts over the requested window;
         *     ``first_seen``/``last_seen`` bound the source's activity inside it, so a
         *     16-second burst and a 10-minute grind are told apart. ``attack_type`` is
         *     ``login_abuse.classify_source`` — the same classifier the Slack alert uses,
         *     so the table and the alert cannot disagree — and ``is_attack`` says whether
         *     the source crossed the detector's thresholds at all.
         *
         *     ⚠️ There is deliberately NO email field. See the endpoint docstring.
         */
        LoginAttackSource: {
            /** Ip Address */
            ip_address: string;
            /** City */
            city: string | null;
            /** Region */
            region: string | null;
            /** Country */
            country: string | null;
            /**
             * First Seen
             * Format: date-time
             */
            first_seen: string;
            /**
             * Last Seen
             * Format: date-time
             */
            last_seen: string;
            /** Attempts */
            attempts: number;
            /** Distinct Emails */
            distinct_emails: number;
            /** Attack Type */
            attack_type: string;
            /** Is Attack */
            is_attack: boolean;
        };
        /**
         * LoginAttackSourcePage
         * @description The attack table: sources busiest-first, plus the window they cover.
         *
         *     ``window_hours`` and ``limit`` echo what was actually applied so the console
         *     can say "in the last N hours" without re-deriving it from the request.
         */
        LoginAttackSourcePage: {
            /** Items */
            items: components["schemas"]["LoginAttackSource"][];
            /** Window Hours */
            window_hours: number | null;
            /** Limit */
            limit: number;
        };
        /**
         * LoginCampaignDeleted
         * @description What deleting one source's campaign ACTUALLY removed, per table.
         *
         *     Every number is a count of rows Postgres reported deleting (each statement
         *     carries ``RETURNING``), never an assumed success — an address that matched
         *     nothing comes back as zeros, which is the only way the engineer learns they
         *     typed it wrong.
         *
         *     ``blocks_deleted`` vs ``active_blocks_deleted``: the first is history
         *     removed, the second is how many of those were IN FORCE at the moment of
         *     deletion, i.e. whether anybody's access actually changed. Deleting a block
         *     row un-blocks the source, and the console has to be able to say that plainly
         *     rather than leaving the engineer to infer it.
         *
         *     ⚠️ THERE IS DELIBERATELY NO EMAIL FIELD, and no list of anything. Same rule
         *     as the attack table, the block list and the Slack alert: the attempted
         *     addresses being deleted are unverified strings a stranger typed, some of them
         *     belong to real people, and a list of them is an enumeration oracle for
         *     anything that reaches this response. Counts only. ``ip_address`` is the
         *     caller's own input echoed back so the UI can name what it removed.
         */
        LoginCampaignDeleted: {
            /** Ip Address */
            ip_address: string;
            /** Failures Deleted */
            failures_deleted: number;
            /** Incidents Deleted */
            incidents_deleted: number;
            /** Blocks Deleted */
            blocks_deleted: number;
            /** Active Blocks Deleted */
            active_blocks_deleted: number;
        };
        /**
         * LoginContext
         * @description Optional client context for a sign-in attempt, forwarded by the frontend
         *     login action from the incoming request — the client IP (``x-forwarded-for``)
         *     and Vercel's IP-geolocation headers. All optional and length-bounded; never
         *     trusted for authorization. Stored on the ``login_events`` row (success) or
         *     ``login_failures`` row (failure) for the engineer Logins tabs, and
         *     ``ip_address`` is also the source key for the #457 automatic block and the
         *     #456 abuse alerts. It is caller-supplied, so that block is built to survive a
         *     forged value (see app/services/login_block.py, property 1). It cannot be
         *     replaced by the request's own forwarded address: these routes are called
         *     server-to-server from the frontend, so that address is the frontend's egress
         *     for every legitimate sign-in. ``extra='forbid'`` rejects unknown keys.
         */
        LoginContext: {
            /** Ip Address */
            ip_address: string | null;
            /** City */
            city: string | null;
            /** Region */
            region: string | null;
            /** Country */
            country: string | null;
        };
        /**
         * LoginEventPage
         * @description A page of login events, newest first, with the total for pagination.
         */
        LoginEventPage: {
            /** Items */
            items: components["schemas"]["LoginEventRow"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
        };
        /**
         * LoginEventRow
         * @description One recorded sign-in for the engineer Logins tab. ``user_id`` is null once
         *     the user has been deleted; ``email`` is the snapshot taken at sign-in, so the
         *     row still shows who it was. ``ip_address`` + ``city``/``region``/``country``
         *     are the approximate (IP-based) origin captured at sign-in; any may be null.
         */
        LoginEventRow: {
            /** Login Event Id */
            login_event_id: number;
            /** User Id */
            user_id: number | null;
            /** Email */
            email: string;
            /**
             * Occurred At
             * Format: date-time
             */
            occurred_at: string;
            /** Ip Address */
            ip_address: string | null;
            /** City */
            city: string | null;
            /** Region */
            region: string | null;
            /** Country */
            country: string | null;
        };
        /**
         * LoginFailurePage
         * @description A page of login failures, newest first, with the total for pagination.
         */
        LoginFailurePage: {
            /** Items */
            items: components["schemas"]["LoginFailureRow"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
        };
        /**
         * LoginFailureRow
         * @description One recorded FAILED sign-in for the engineer Login-failures tab. ``email``
         *     is the attempted address, snapshotted at the attempt (it may not belong to any
         *     account — a probe/typo). ``ip_address`` + ``city``/``region``/``country`` are
         *     the approximate (IP-based) origin, and ``reason`` a coarse failure code; any
         *     may be null.
         */
        LoginFailureRow: {
            /** Login Failure Id */
            login_failure_id: number;
            /** Email */
            email: string;
            /**
             * Occurred At
             * Format: date-time
             */
            occurred_at: string;
            /** Ip Address */
            ip_address: string | null;
            /** City */
            city: string | null;
            /** Region */
            region: string | null;
            /** Country */
            country: string | null;
            /** Reason */
            reason: string | null;
        };
        /**
         * LoginIpBlockLifted
         * @description Acknowledgement that a block was lifted, echoing what stopped applying.
         */
        LoginIpBlockLifted: {
            /** Block Id */
            block_id: number;
            /** Ip Address */
            ip_address: string;
        };
        /**
         * LoginIpBlockPage
         * @description Blocks for this environment, active ones first.
         *
         *     ``block_seconds`` and ``auto_block_enabled`` are echoed so the console can
         *     say how long a new block lasts, and can show "automatic blocking is OFF"
         *     rather than presenting an empty list as if it meant "nobody is blocked".
         */
        LoginIpBlockPage: {
            /** Items */
            items: components["schemas"]["LoginIpBlockRow"][];
            /** Active Only */
            active_only: boolean;
            /** Limit */
            limit: number;
            /** Block Seconds */
            block_seconds: number;
            /** Auto Block Enabled */
            auto_block_enabled: boolean;
        };
        /**
         * LoginIpBlockRow
         * @description One automatic login block (#457), for the engineer console's list.
         *
         *     ``active`` is computed by the database as
         *     ``lifted_at IS NULL AND blocked_until > now()`` rather than by the client,
         *     so a stale browser tab cannot show a lapsed block as live. ``blocked_until``
         *     is the whole safety story in one field: it is never null and never more than
         *     24 hours out, so every row here ends by itself.
         *
         *     ⚠️ There is deliberately NO email field, for the same reason the attack table
         *     has none — see that endpoint's docstring.
         */
        LoginIpBlockRow: {
            /** Block Id */
            block_id: number;
            /** Ip Address */
            ip_address: string;
            /**
             * Blocked At
             * Format: date-time
             */
            blocked_at: string;
            /**
             * Blocked Until
             * Format: date-time
             */
            blocked_until: string;
            /** Active */
            active: boolean;
            /** Attempt Count */
            attempt_count: number;
            /** Distinct Email Count */
            distinct_email_count: number;
            /** Pattern */
            pattern: string | null;
            /** Abuse Incident Id */
            abuse_incident_id: number | null;
            /** Lifted At */
            lifted_at: string | null;
            /** Lifted By User Id */
            lifted_by_user_id: number | null;
        };
        /**
         * LoginPrecheckRequest
         * @description Email to evaluate the pre-login throttle/lock state for.
         *
         *     ``context`` is OPTIONAL and carries the same client IP / geo the record call
         *     already forwards. It was added by #457 so the pre-check — the call that
         *     actually stops a sign-in being attempted — can see whether the caller's
         *     source is blocked. A client that omits it (any frontend built before #457)
         *     simply gets no block evaluation here and is refused at
         *     ``POST /auth/login/record`` instead: the feature degrades, it does not break.
         *
         *     Nothing in ``context`` is trusted for authorization; see LoginContext.
         */
        LoginPrecheckRequest: {
            /** Email */
            email: string;
            context?: components["schemas"]["LoginContext"] | null;
        };
        /**
         * LoginPurgeResult
         * @description Count of login-history rows removed by the engineer purge (#200).
         */
        LoginPurgeResult: {
            /** Deleted */
            deleted: number;
        };
        /**
         * LoginRecordRequest
         * @description Outcome of a login attempt, to update the rolling failed-login counter.
         *
         *     On a FAILURE the optional ``context`` (client IP + geo) and coarse ``reason``
         *     are also logged as a per-attempt ``login_failures`` row (the engineer
         *     Login-failures tab). Both are ignored on success. ``extra='forbid'`` rejects
         *     unknown keys.
         */
        LoginRecordRequest: {
            /** Email */
            email: string;
            /** Success */
            success: boolean;
            context?: components["schemas"]["LoginContext"] | null;
            /** Reason */
            reason?: string | null;
        };
        /**
         * LoginRecordedResponse
         * @description Acknowledgement that a successful sign-in was recorded, echoing the
         *     stamped time so a client could display it.
         */
        LoginRecordedResponse: {
            /**
             * Status
             * @default ok
             */
            status: string;
            /**
             * Last Login At
             * Format: date-time
             */
            last_login_at: string;
        };
        /**
         * LoginThrottleStatus
         * @description Pre-login throttle status.
         *
         *     ``reason`` is ``ok`` or ``cooldown`` and nothing else, and
         *     ``retry_after_seconds`` is set for ``cooldown`` only. Every field is derived
         *     from the per-email failure counter (or, for a #457 block, from the source
         *     address) — never from whether the email is a real account or whether that
         *     account is hard-locked — so the body is identical for all of them
         *     (anti-enumeration, see app/services/login_lockout.py). A hard-locked account
         *     is refused AFTER authentication instead, with 403 / ``account_locked``.
         *
         *     These routes no longer emit ``locked``; the frontend still shows one generic
         *     message for any refusal, so an older client is unaffected either way.
         */
        LoginThrottleStatus: {
            /** Allowed */
            allowed: boolean;
            /** Reason */
            reason: string;
            /** Retry After Seconds */
            retry_after_seconds: number | null;
        };
        /**
         * LogoutResponse
         * @description Result of ``POST /auth/logout``. ``ended`` is true when this call ended
         *     the caller's session on the API; false when there was nothing to end (the
         *     token carried no session id, or the account's active session is already a
         *     different one).
         */
        LogoutResponse: {
            /** Ended */
            ended: boolean;
        };
        /**
         * MaintenanceEnableRequest
         * @description Optional override for the public maintenance message.
         *
         *     Bounded because the value is rendered to the public. Omit (or send null) to
         *     use the default copy.
         */
        MaintenanceEnableRequest: {
            /** Message */
            message?: string | null;
        };
        /**
         * MaintenanceEnableResult
         * @description State after enabling, plus how many sessions the switch ended.
         */
        MaintenanceEnableResult: {
            /** Enabled */
            enabled: boolean;
            /** Message */
            message: string | null;
            /** Enabled At */
            enabled_at: string | null;
            /** Enabled By Email */
            enabled_by_email: string | null;
            /**
             * Sessions Ended
             * @default 0
             */
            sessions_ended: number;
        };
        /**
         * MaintenanceState
         * @description Engineer-console view: the public status plus operational detail.
         */
        MaintenanceState: {
            /** Enabled */
            enabled: boolean;
            /** Message */
            message: string | null;
            /** Enabled At */
            enabled_at: string | null;
            /** Enabled By Email */
            enabled_by_email: string | null;
        };
        /**
         * MaintenanceStatus
         * @description PUBLIC status — the only thing an unauthenticated caller may learn.
         *
         *     ``enabled`` plus the engineer-authored public ``message``. NEVER add the
         *     actor, the timestamps, version/build info, or any other internal detail:
         *     this endpoint is reachable by anyone on the internet.
         */
        MaintenanceStatus: {
            /** Enabled */
            enabled: boolean;
            /** Message */
            message: string | null;
        };
        /**
         * NetTrekAreaKey
         * @description The fixed set of NetTrek areas. ``other`` has only a Hosts report.
         * @enum {string}
         */
        NetTrekAreaKey: "dallas" | "san_francisco" | "los_angeles" | "phoenix" | "seattle" | "washington_dc" | "new_york" | "wasatch" | "other";
        /** NetTrekAreaSummary */
        NetTrekAreaSummary: {
            key: components["schemas"]["NetTrekAreaKey"];
            /** Name */
            name: string;
            hosts: components["schemas"]["NetTrekReportCount"];
            area_alumni: components["schemas"]["NetTrekReportCount"] | null;
        };
        /**
         * NetTrekReportCount
         * @description One report link on the landing page.
         */
        NetTrekReportCount: {
            kind: components["schemas"]["NetTrekReportKind"];
            /** Title */
            title: string;
            /** Count */
            count: number;
        };
        /**
         * NetTrekReportKind
         * @enum {string}
         */
        NetTrekReportKind: "hosts" | "area_alumni";
        /** NetTrekReportPage */
        NetTrekReportPage: {
            area: components["schemas"]["NetTrekAreaKey"];
            /** Area Name */
            area_name: string;
            kind: components["schemas"]["NetTrekReportKind"];
            /** Title */
            title: string;
            /** Items */
            items: components["schemas"]["NetTrekRow"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
            filter_options: components["schemas"]["ReportFilterOptions"];
        };
        /**
         * NetTrekRow
         * @description One person on a report — the issue's columns, in order, plus the id the
         *     UI links to the profile with. ``gender`` is ``None`` for a caller who cannot
         *     edit alumni (it is a view_only-hidden field).
         */
        NetTrekRow: {
            /** Alumni Id */
            alumni_id: number;
            /** First Name */
            first_name: string | null;
            /** Middle Name */
            middle_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Company */
            company: string | null;
            /** Job Title */
            job_title: string | null;
            /** Industry */
            industry: string | null;
            /** Secondary Industry */
            secondary_industry: string | null;
            /** Company City */
            company_city: string | null;
            /** Company State */
            company_state: string | null;
            /** Permanent Email */
            permanent_email: string | null;
            /** Work Email */
            work_email: string | null;
            /** Phone */
            phone: string | null;
            /** Linkedin Url */
            linkedin_url: string | null;
            /** Gender */
            gender: string | null;
            /** Graduation Year */
            graduation_year: number | null;
        };
        /** NetTrekSummary */
        NetTrekSummary: {
            /** Areas */
            areas: components["schemas"]["NetTrekAreaSummary"][];
        };
        /**
         * NewPeopleBulkRejectRequest
         * @description ``POST /survey/new-people/submissions/reject``.
         */
        NewPeopleBulkRejectRequest: {
            /** Submission Ids */
            submission_ids: number[];
        };
        /**
         * NewPeopleBulkRejectResult
         * @description How many of the ids were pending and are now rejected (and purged).
         */
        NewPeopleBulkRejectResult: {
            /** Rejected */
            rejected: number;
        };
        /**
         * NewPeopleInviteRequest
         * @description ``POST /survey/new-people/invite``: the raw pasted text. Addresses may be
         *     separated by any mix of commas, semicolons, spaces and new lines.
         */
        NewPeopleInviteRequest: {
            /** Emails */
            emails: string;
        };
        /**
         * NewPeopleInviteResult
         * @description What the invite send did. ``sent_to`` holds the normalised (trimmed,
         *     lower-cased) addresses actually emailed. ``skipped`` reports every address
         *     that was not emailed, once, with its reason; an address listed twice is
         *     emailed once AND reported once as ``duplicate``.
         */
        NewPeopleInviteResult: {
            /** Sent */
            sent: number;
            /** Sent To */
            sent_to: string[];
            /** Skipped */
            skipped: components["schemas"]["NewPeopleInviteSkipped"][];
        };
        /**
         * NewPeopleInviteSkipped
         * @description One pasted address that was NOT emailed, and why.
         */
        NewPeopleInviteSkipped: {
            /** Email */
            email: string;
            /**
             * Reason
             * @enum {string}
             */
            reason: "invalid" | "duplicate" | "in_database" | "recently_invited";
        };
        /**
         * NewPeopleLinkRead
         * @description The shared link as staff see it. ``key`` is the secret in the public URL.
         */
        NewPeopleLinkRead: {
            /** Enabled */
            enabled: boolean;
            /** Key */
            key: string;
            /** Updated At */
            updated_at: string;
        };
        /**
         * NewPeopleLinkUpdate
         * @description ``PUT /survey/new-people/link``: the on/off switch.
         */
        NewPeopleLinkUpdate: {
            /** Enabled */
            enabled: boolean;
        };
        /**
         * NewPeoplePendingCount
         * @description ``GET /survey/new-people/submissions/count`` (fa-web-app #958): how many
         *     new-people submissions wait for review. A number only -- no names.
         */
        NewPeoplePendingCount: {
            /** Pending */
            pending: number;
        };
        /**
         * NewPeopleRequiredFields
         * @description Required fields per kind. Each inner list is an ANY-OF group: at least one
         *     key in it must be answered (so the email group is personal OR work).
         */
        NewPeopleRequiredFields: {
            /** Alum */
            alum: string[][];
            /** Friend */
            friend: string[][];
        };
        /**
         * NewPeopleSurveyInfo
         * @description ``GET /survey/new/{key}``: what the public form needs before it renders.
         *     The server is the single source of truth for which fields are required.
         */
        NewPeopleSurveyInfo: {
            required_fields: components["schemas"]["NewPeopleRequiredFields"];
            /** State Required Countries */
            state_required_countries: string[];
            support_contact: components["schemas"]["SurveySupportContact"] | null;
        };
        /**
         * NewPersonApproveRequest
         * @description ``POST /survey/new-people/submissions/{id}/approve``.
         *
         *     ``create`` makes a new record (``kind`` overrides the submitted kind; null
         *     keeps it). ``merge`` applies the answers to ``alumni_id`` (required) as if
         *     that person had answered the normal survey. ``submitted_at`` must equal the
         *     row's, or the approve is refused with 409.
         */
        NewPersonApproveRequest: {
            /**
             * Action
             * @enum {string}
             */
            action: "create" | "merge";
            /** Kind */
            kind?: ("alum" | "friend") | null;
            /** Alumni Id */
            alumni_id?: number | null;
            /** Submitted At */
            submitted_at: string;
            /** Overwrite Fields */
            overwrite_fields?: string[];
        };
        /**
         * NewPersonApproveResult
         * @description The record the approval created or updated, plus soft duplicate warnings
         *     (never blocking: the write is already committed).
         */
        NewPersonApproveResult: {
            /** Alumni Id */
            alumni_id: number;
            /** Created */
            created: boolean;
            /**
             * Duplicate Warnings
             * @default []
             */
            duplicate_warnings: components["schemas"]["DuplicateWarning"][];
            /**
             * Warnings
             * @default []
             */
            warnings: string[];
        };
        /**
         * NewPersonMergePreview
         * @description What a MERGE of a submission into ``alumni_id`` would change.
         */
        NewPersonMergePreview: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Deceased */
            deceased: boolean;
            /** Changes */
            changes: components["schemas"]["SurveyChange"][];
            /** Overwrites */
            overwrites: string[];
        };
        /**
         * NewPersonPossibleMatch
         * @description A live record that may be the same person (same BYU ID, email, or
         *     first + last name).
         */
        NewPersonPossibleMatch: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Graduation Year */
            graduation_year: number | null;
            /** Is Friend */
            is_friend: boolean;
            /**
             * Match Reason
             * @enum {string}
             */
            match_reason: "byu_id" | "email" | "name";
        };
        /**
         * NewPersonSubmissionField
         * @description One answered question, in display form.
         */
        NewPersonSubmissionField: {
            /** Field Key */
            field_key: string;
            /** Label */
            label: string;
            /** Value */
            value: string;
        };
        /**
         * NewPersonSubmissionItem
         * @description One pending submission in the New people review queue.
         */
        NewPersonSubmissionItem: {
            /** Submission Id */
            submission_id: number;
            /**
             * Kind
             * @enum {string}
             */
            kind: "alum" | "friend";
            /** Submitted At */
            submitted_at: string;
            /** Name */
            name: string;
            /** Email */
            email: string | null;
            /** Fields */
            fields: components["schemas"]["NewPersonSubmissionField"][];
            /** Comments */
            comments: string | null;
            /** Possible Matches */
            possible_matches: components["schemas"]["NewPersonPossibleMatch"][];
        };
        /**
         * NewPersonSubmitRequest
         * @description ``POST /survey/new/{key}``.
         *
         *     ``fields`` takes the same keys, caps and cleaning as
         *     ``SurveySubmitRequest.fields``; ``comments`` and ``fill_seconds`` follow the
         *     same rules as there. ``website`` is a HONEYPOT: a hidden input a person never
         *     fills. Anything in it means a bot, and the server answers 200 while storing
         *     nothing.
         */
        NewPersonSubmitRequest: {
            /**
             * Kind
             * @enum {string}
             */
            kind: "alum" | "friend";
            /** Fields */
            fields: {
                [key: string]: string;
            };
            /** Comments */
            comments?: string | null;
            /** Fill Seconds */
            fill_seconds?: number | null;
            /**
             * Website
             * @default
             */
            website: string;
        };
        /**
         * NewPersonSubmitResult
         * @description Always the same body, so a bot cannot tell a held submission from a
         *     honeypot drop.
         */
        NewPersonSubmitResult: {
            /**
             * Received
             * @default true
             */
            received: boolean;
        };
        /**
         * NoteCreate
         * @description Body for creating a note. ``extra='forbid'`` rejects unknown keys.
         */
        NoteCreate: {
            entity_type: components["schemas"]["NoteEntityType"];
            /** Entity Id */
            entity_id: number;
            /** Body */
            body: string;
        };
        /**
         * NoteEntityType
         * @description The three levels a note can attach to.
         * @enum {string}
         */
        NoteEntityType: "alumni" | "interaction" | "event";
        /**
         * NoteRead
         * @description A note as returned to clients. ``author`` is the resolved display name of
         *     the creator (snapshot of the user record at read time, or ``None`` if the
         *     user was deleted).
         *
         *     ``can_edit`` is per CALLER: whether the requesting user may edit and delete
         *     this note (any note with ``notes.manage``; only their own with
         *     ``notes.create``). A display hint only — the server re-checks every write.
         */
        NoteRead: {
            /** Note Id */
            note_id: number;
            entity_type: components["schemas"]["NoteEntityType"];
            /** Entity Id */
            entity_id: number;
            /** Body */
            body: string;
            /** Author */
            author: string | null;
            /**
             * Can Edit
             * @default false
             */
            can_edit: boolean;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Updated At
             * Format: date-time
             */
            updated_at: string;
        };
        /**
         * NoteUpdate
         * @description Body for editing a note. Only the free-text body is mutable; the attach
         *     target is fixed at creation.
         */
        NoteUpdate: {
            /** Body */
            body: string;
        };
        /**
         * OpportunityLinkBulkDeleteRequest
         * @description The ids a staff member multi-selected in the Links tab and asked to delete.
         *
         *     Capped at :data:`MAX_LINKS_PER_BULK_DELETE`; duplicates in the list are
         *     collapsed by the service, so sending the same id twice deletes one row and
         *     reports it once.
         */
        OpportunityLinkBulkDeleteRequest: {
            /**
             * Opportunity Link Ids
             * @description Ids of the links to delete. At most 100 per call.
             */
            opportunity_link_ids: number[];
        };
        /**
         * OpportunityLinkBulkDeleteResult
         * @description What a bulk delete actually did — per id, not just a count.
         *
         *     BEST-EFFORT, NOT ALL-OR-NOTHING, and the response is shaped to make that
         *     safe. The ids come from a list the browser rendered some seconds ago, so an
         *     id can be stale for the most ordinary reason there is: somebody else already
         *     deleted it. Failing the whole batch over a row that is already in the state
         *     the caller asked for would mean the more links you select the more likely the
         *     button does nothing — and the caller would have to diff the list by hand to
         *     find out which. So every id that resolves is deleted, in ONE transaction, and
         *     the ids that did not resolve are named in ``missing_ids`` rather than
         *     silently folded into a smaller count. Nothing is guessed at and nothing is
         *     hidden: ``len(deleted_ids) + len(missing_ids) == requested``.
         */
        OpportunityLinkBulkDeleteResult: {
            /** Requested */
            requested: number;
            /** Deleted Ids */
            deleted_ids: number[];
            /** Missing Ids */
            missing_ids: number[];
        };
        /**
         * OpportunityLinkCreate
         * @description Staff manual entry. ``alumni_id`` is explicit — staff are recording an
         *     opportunity ON BEHALF of an alum, so provenance has to be stated. On the
         *     survey path it comes from the signed token instead and is never client-supplied.
         */
        OpportunityLinkCreate: {
            /**
             * Is Own Company
             * @default false
             */
            is_own_company: boolean;
            /** Company Name */
            company_name?: string | null;
            /** Url */
            url: string;
            /** Location City */
            location_city?: string | null;
            /** Location State */
            location_state?: string | null;
            /** Location Country */
            location_country?: string | null;
            /**
             * Role Type
             * @enum {string}
             */
            role_type: "internship" | "full_time" | "both";
            /** Application Deadline */
            application_deadline?: string | null;
            /** Details */
            details?: string | null;
            /** Alumni Id */
            alumni_id: number;
        };
        /**
         * OpportunityLinkDigestState
         * @description Engineer-console view of the digest setting.
         *
         *     ``recipients`` empty means no digest: the per-posting alert to the engineer
         *     channel (#771) is what fires instead. ``email_configured`` says whether the
         *     API can send mail at all (Resend key and a From address); when it is false
         *     the digest cannot go out, so the per-posting alert stays on even with
         *     recipients set, and the console says so.
         *
         *     ``reported_through`` is the digest's watermark: every posting submitted up to
         *     then has been reported. ``None`` until the first digest goes out.
         */
        OpportunityLinkDigestState: {
            /** Recipients */
            recipients: string[];
            /**
             * Email Configured
             * @default false
             */
            email_configured: boolean;
            /** Reported Through */
            reported_through: string | null;
            /** Updated At */
            updated_at: string | null;
            /** Updated By Email */
            updated_by_email: string | null;
        };
        /**
         * OpportunityLinkDigestUpdate
         * @description Replace the recipient list. ``extra="forbid"`` so a typo'd field is a 422
         *     rather than a silently ignored no-op. An empty list turns the digest off.
         */
        OpportunityLinkDigestUpdate: {
            /** Recipients */
            recipients: string[];
        };
        /**
         * OpportunityLinkPage
         * @description A page of links: the ``{items, total, limit, offset}`` envelope the other
         *     paginated list endpoints return.
         */
        OpportunityLinkPage: {
            /** Items */
            items: components["schemas"]["OpportunityLinkRead"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
            /** Previous Semester */
            previous_semester: string | null;
        };
        /**
         * OpportunityLinkRead
         * @description One link as the staff list sees it.
         *
         *     ``company_name`` here is the RESOLVED display name: the alum's current
         *     employer when ``is_own_company`` is set (looked up at read time so it follows
         *     a job change), otherwise the typed name. It can be ``None`` when an alum
         *     ticked "my company" and has no employer on file — the list shows a dash
         *     rather than inventing one.
         */
        OpportunityLinkRead: {
            /** Opportunity Link Id */
            opportunity_link_id: number;
            /** Alumni Id */
            alumni_id: number;
            /** Submitted By */
            submitted_by: string | null;
            /** Is Own Company */
            is_own_company: boolean;
            /** Company Name */
            company_name: string | null;
            /** Url */
            url: string;
            /** Location City */
            location_city: string | null;
            /** Location State */
            location_state: string | null;
            /** Location Country */
            location_country: string | null;
            /**
             * Role Type
             * @enum {string}
             */
            role_type: "internship" | "full_time" | "both";
            /** Application Deadline */
            application_deadline: string | null;
            /** Details */
            details: string | null;
            /**
             * Status
             * @enum {string}
             */
            status: "pending" | "approved" | "rejected";
            /**
             * Source
             * @enum {string}
             */
            source: "survey" | "staff";
            /**
             * Submitted At
             * Format: date-time
             */
            submitted_at: string;
            /** Reviewed By */
            reviewed_by: string | null;
            /** Reviewed At */
            reviewed_at: string | null;
            /**
             * Semester
             * @description The semester as the ``semester`` query parameter spells it:
             *     ``Fall-2026``. The Links page groups on this.
             */
            readonly semester: string;
            /**
             * Semester Label
             * @description The same semester for display and the CSV: ``Fall 2026``.
             */
            readonly semester_label: string;
        };
        /**
         * OpportunityLinkSemesterCount
         * @description One semester that has links under the current filters, and how many.
         */
        OpportunityLinkSemesterCount: {
            /** Semester */
            semester: string;
            /** Label */
            label: string;
            /** Count */
            count: number;
        };
        /**
         * OpportunityLinkSemesters
         * @description The semesters the Links filter offers as checkboxes (#876): every
         *     semester with at least one link under the current filters, newest first.
         */
        OpportunityLinkSemesters: {
            /** Items */
            items: components["schemas"]["OpportunityLinkSemesterCount"][];
        };
        /**
         * OpportunityLinkSubmitRequest
         * @description The public survey body: a batch of links from one alum.
         *
         *     Batched because the survey page collects them together, and capped because
         *     this is an unauthenticated write — ``_MAX_LINKS_PER_SUBMIT`` bounds how many
         *     rows one call can create, the same way the field-submit route caps payload
         *     bytes. The whole batch is refused or accepted together, so a submitter never
         *     has to guess which of their entries landed.
         */
        OpportunityLinkSubmitRequest: {
            /** Links */
            links: components["schemas"]["OpportunitySurveyLinkSubmit"][];
        };
        /**
         * OpportunityLinkSubmitResult
         * @description Outcome of a public submit — how many links were staged for review.
         *
         *     Mirrors ``SurveySubmitResult``: the alum is told their entries are pending,
         *     never that they are live.
         */
        OpportunityLinkSubmitResult: {
            /** Staged */
            staged: boolean;
            /** Link Count */
            link_count: number;
        };
        /**
         * OpportunityLinkUpdate
         * @description A staff edit. Every field optional; only what is sent is changed.
         *
         *     ``model_fields_set`` is what distinguishes "not sent" from "sent as null", so
         *     clearing a deadline is expressible and omitting it is not a clear.
         *
         *     ⚠️ NOTE THE ABSENCE of an ``application_deadline`` validator here, unlike
         *     ``OpportunityLinkBase``. It is missing ON PURPOSE and must stay missing.
         *
         *     "Not in the past" is a rule about a NEW deadline, and this schema cannot tell
         *     a new one from the one already on the row — it never sees the stored value. A
         *     validator here would refuse two things it must not:
         *
         *       * a reviewer fixing a typo in the details of a posting whose deadline has
         *         already passed (the row must stay editable — an expired posting with a
         *         wrong URL is worse than an expired posting), and
         *       * any client that PATCHes the whole object back, deadline included,
         *         unchanged.
         *
         *     So the rule is enforced in ``services.opportunity_links.update_link``, which
         *     holds both the submitted value and the stored one and applies it only when the
         *     two differ. A past deadline that is genuinely BEING SET is still refused there.
         */
        OpportunityLinkUpdate: {
            /** Is Own Company */
            is_own_company?: boolean | null;
            /** Company Name */
            company_name?: string | null;
            /** Url */
            url?: string | null;
            /** Location City */
            location_city?: string | null;
            /** Location State */
            location_state?: string | null;
            /** Location Country */
            location_country?: string | null;
            /** Role Type */
            role_type?: ("internship" | "full_time" | "both") | null;
            /** Application Deadline */
            application_deadline?: string | null;
            /** Details */
            details?: string | null;
        };
        /**
         * OpportunitySurveyLinkSubmit
         * @description One link submitted through the PUBLIC survey. Identical field rules to the
         *     staff shape by inheritance — that sameness is the point, and it is what the
         *     prior High-severity finding was about. ``alumni_id`` is deliberately absent:
         *     it comes from the signed token, so a submitter cannot post links onto someone
         *     else's record.
         */
        OpportunitySurveyLinkSubmit: {
            /**
             * Is Own Company
             * @default false
             */
            is_own_company: boolean;
            /** Company Name */
            company_name: string | null;
            /** Url */
            url: string;
            /** Location City */
            location_city: string | null;
            /** Location State */
            location_state: string | null;
            /** Location Country */
            location_country: string | null;
            /**
             * Role Type
             * @enum {string}
             */
            role_type: "internship" | "full_time" | "both";
            /** Application Deadline */
            application_deadline: string | null;
            /** Details */
            details: string | null;
        };
        /**
         * OtherSecondaryIndustries
         * @description ``GET /dashboard/other-industries``: the people in the "Other" bar,
         *     grouped by secondary industry, highest count first. ``total`` is the sum of
         *     the rows — the size of the ``industry_group=other`` population.
         */
        OtherSecondaryIndustries: {
            /** Total */
            total: number;
            /** Rows */
            rows: components["schemas"]["OtherSecondaryIndustryRow"][];
        };
        /**
         * OtherSecondaryIndustryRow
         * @description One row of the dashboard "Other" table (fa-web-app#936).
         *
         *     ``name`` is the clean display name ("Healthcare", "Law", or "No secondary
         *     industry"). To open the alumni in this row, the client sends
         *     ``industry_group=other`` plus ``secondary_industry_group=<group>`` — or
         *     ``no_secondary_industry=true`` when ``no_secondary`` is set (``group`` is
         *     then null).
         */
        OtherSecondaryIndustryRow: {
            /** Name */
            name: string;
            /** Group */
            group: string | null;
            /**
             * No Secondary
             * @default false
             */
            no_secondary: boolean;
            /** Count */
            count: number;
        };
        /**
         * OutreachGroupKey
         * @description One Outreach landing page.
         * @enum {string}
         */
        OutreachGroupKey: "conference" | "speakers" | "sponsors" | "mentors" | "case_competition" | "event_help";
        /** OutreachGroupSummary */
        OutreachGroupSummary: {
            group: components["schemas"]["OutreachGroupKey"];
            /** Title */
            title: string;
            /** Links */
            links: components["schemas"]["OutreachListLink"][];
        };
        /**
         * OutreachListKey
         * @description One list on a landing page. Which keys a group has is fixed by the
         *     backend (``outreach_lists.GROUP_LISTS``); ``industry`` (Alumni Mentors,
         *     Case Competition Hosts, Event Help) also takes an ``industry`` query
         *     parameter naming the industry. ``all`` is everyone willing (Case
         *     Competition Hosts, Event Help).
         * @enum {string}
         */
        OutreachListKey: "real_estate" | "corporate_finance" | "financial_services" | "utah" | "out_of_state" | "industry" | "no_industry" | "women" | "all";
        /**
         * OutreachListLink
         * @description One report link on a landing page.
         */
        OutreachListLink: {
            key: components["schemas"]["OutreachListKey"];
            /** Industry */
            industry: string | null;
            /** Title */
            title: string;
            /** Count */
            count: number;
        };
        /** OutreachListPage */
        OutreachListPage: {
            group: components["schemas"]["OutreachGroupKey"];
            /** Group Title */
            group_title: string;
            key: components["schemas"]["OutreachListKey"];
            /** Industry */
            industry: string | null;
            /** Title */
            title: string;
            /** Items */
            items: components["schemas"]["NetTrekRow"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
            filter_options: components["schemas"]["ReportFilterOptions"];
        };
        /**
         * PasswordChangeRequest
         * @description Body for ``POST /auth/password/change``: the new password only. There is
         *     no user id — the route acts on the token's own account.
         */
        PasswordChangeRequest: {
            /** New Password */
            new_password: string;
        };
        /**
         * PasswordCompleteResponse
         * @description Acknowledgement that the caller's force-change flag was cleared.
         */
        PasswordCompleteResponse: {
            /**
             * Status
             * @default ok
             */
            status: string;
        };
        /**
         * PayItForwardSummary
         * @description Per-alumnus Pay It Forward Fund roll-up shown on the profile (#403).
         *
         *     Aggregated from the donations ledger. ``last_donation_amount`` and
         *     ``total_lifetime_amount`` are DOLLAR amounts, gated to amount-viewers
         *     (full_access+) exactly like the donations endpoints — they are ``null`` for a
         *     caller without that capability, while ``donation_count`` and
         *     ``last_donation_date`` stay visible. ``last_donation_date`` is month-level:
         *     the ledger records a year + optional month (no day), so the day is always the
         *     1st and the month defaults to January when only a year is on file. A
         *     non-donor has ``donation_count == 0`` and every other field ``null``.
         */
        PayItForwardSummary: {
            /** Last Donation Amount */
            last_donation_amount: number | null;
            /** Last Donation Date */
            last_donation_date: string | null;
            /** Total Lifetime Amount */
            total_lifetime_amount: number | null;
            /**
             * Donation Count
             * @default 0
             */
            donation_count: number;
        };
        /**
         * PermissionMatrix
         * @description The full permission config: every capability and every role's grants.
         *
         *     Ordered most → least privileged. The capabilities table (#163) renders the
         *     non-engineer roles; the permission editor (#164) renders the full matrix and
         *     toggles the editable cells.
         */
        PermissionMatrix: {
            /** Capabilities */
            capabilities: components["schemas"]["CapabilityInfo"][];
            /** Roles */
            roles: components["schemas"]["RoleGrants"][];
        };
        /**
         * PermissionToggleRequest
         * @description Grant or revoke a single capability for a single role.
         */
        PermissionToggleRequest: {
            /** Role */
            role: string;
            /** Capability */
            capability: string;
            /** Granted */
            granted: boolean;
        };
        /**
         * PreviewLogRequest
         * @description Record that the engineer entered preview-as-role mode for ``role`` (#165).
         */
        PreviewLogRequest: {
            /** Role */
            role: string;
        };
        /**
         * PreviewLogResponse
         * @description Acknowledgement that a preview-as-role entry was logged.
         */
        PreviewLogResponse: {
            /**
             * Status
             * @default ok
             */
            status: string;
        };
        /**
         * ProfileRead
         * @description The full profile aggregate for one alumni.
         */
        ProfileRead: {
            alumni: components["schemas"]["AlumniRead"];
            /** Spouse Alumni Name */
            spouse_alumni_name: string | null;
            contact: components["schemas"]["ContactRead"] | null;
            current_career: components["schemas"]["CurrentCareerRead"] | null;
            /**
             * Employment History
             * @default []
             */
            employment_history: components["schemas"]["EmploymentHistoryRead"][];
            /**
             * Education
             * @default []
             */
            education: components["schemas"]["EducationRead"][];
            /**
             * Leadership
             * @default []
             */
            leadership: components["schemas"]["LeadershipRead"][];
            program_engagement: components["schemas"]["ProgramEngagementRead"] | null;
            /**
             * Engagement Notes
             * @default []
             */
            engagement_notes: components["schemas"]["EngagementNoteRead"][];
            /**
             * Tags
             * @default []
             */
            tags: string[];
            /**
             * Status Labels
             * @default []
             */
            status_labels: string[];
            /**
             * Surveys
             * @default []
             */
            surveys: components["schemas"]["SurveyRead"][];
            /** Next Survey Date */
            next_survey_date: string | null;
            /** Survey Last Submitted At */
            survey_last_submitted_at: string | null;
            /** Survey Last Sent At */
            survey_last_sent_at: string | null;
            /**
             * Interactions
             * @default []
             */
            interactions: components["schemas"]["InteractionRead"][];
            /**
             * Interaction Count
             * @default 0
             */
            interaction_count: number;
            /**
             * Tasks
             * @default []
             */
            tasks: components["schemas"]["TaskRead"][];
            /**
             * Attachments
             * @default []
             */
            attachments: components["schemas"]["AttachmentRead"][];
            /**
             * Events
             * @default []
             */
            events: components["schemas"]["EventAttendedRead"][];
            /**
             * Conferences
             * @default []
             */
            conferences: components["schemas"]["ConferenceAttendedRead"][];
            /**
             * Engagement History
             * @default []
             */
            engagement_history: components["schemas"]["EngagementHistoryItem"][];
            /**
             * Custom Engagements
             * @default []
             */
            custom_engagements: components["schemas"]["CustomEngagementRead"][];
            pay_it_forward: components["schemas"]["PayItForwardSummary"];
            /**
             * Audit
             * @default []
             */
            audit: components["schemas"]["AuditEntryRead"][];
            /**
             * Employer Display
             * @description What the profile SHOWS as the employer (#536): ``current_career
             *     .current_employer`` when set, else ``alumni.employment_status`` for the
             *     non-employed statuses, else null. Lives on the aggregate rather than on
             *     ``CurrentCareerRead`` because the fallback must still fire when there
             *     is NO career row at all. Same function as the alumni list and the CSV
             *     export; the stored fields are untouched.
             */
            readonly employer_display: string | null;
        };
        /** ProgramEngagementRead */
        ProgramEngagementRead: {
            /** Engagement Profile Id */
            engagement_profile_id: number;
            /** Nettrek Host Willing */
            nettrek_host_willing: boolean;
            /** Finance Conference Willing */
            finance_conference_willing: boolean;
            /** Mentor Willing */
            mentor_willing: boolean;
            /** Company Event Sponsor Willing */
            company_event_sponsor_willing: boolean;
            /** Guest Speaker Willing */
            guest_speaker_willing: boolean;
            /** Help At Event Willing */
            help_at_event_willing: boolean;
            /** Case Competition Host Willing */
            case_competition_host_willing: boolean;
            /** Women In Finance Mentor Willing */
            women_in_finance_mentor_willing: boolean;
            /** Hired Finance Intern */
            hired_finance_intern: boolean;
            /** Hired Finance Full Time */
            hired_finance_full_time: boolean;
            /** Piff Donor */
            piff_donor: boolean;
            /** Cfp Designation */
            cfp_designation: string | null;
            /** Cfa Designation */
            cfa_designation: string | null;
            /** Cpa Designation */
            cpa_designation: string | null;
            /** Engagement Notes */
            engagement_notes: string | null;
        };
        /** RadiusAlumniRow */
        RadiusAlumniRow: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** City */
            city: string | null;
            /** State */
            state: string | null;
            /** Graduation Year */
            graduation_year: number | null;
            /** Current Employer */
            current_employer: string | null;
            /** Current Title */
            current_title: string | null;
            /** Employer Display */
            employer_display: string | null;
            /** Distance Miles */
            distance_miles: number;
        };
        /** RadiusPage */
        RadiusPage: {
            /** Items */
            items: components["schemas"]["RadiusAlumniRow"][];
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
            /** Center Lat */
            center_lat: number;
            /** Center Lng */
            center_lng: number;
            /** Radius Miles */
            radius_miles: number;
        };
        /**
         * ReportFilterOptions
         * @description The choices for a list's dropdown filters: only values on the list, and
         *     for each column only those still reachable under the OTHER active filters,
         *     so no choice leads to an empty table (fa-web-app #918). ``gender`` is
         *     ``None`` for a caller who cannot edit alumni: they may not filter or sort
         *     on it.
         */
        ReportFilterOptions: {
            /** Industry */
            industry: string[];
            /** Secondary Industry */
            secondary_industry: string[];
            /** Company State */
            company_state: string[];
            /** Gender */
            gender: string[] | null;
            /** Graduation Year */
            graduation_year: number[];
        };
        /**
         * ReportSortColumn
         * @description Every column of an Outreach people table, named after its
         *     :class:`NetTrekRow` field. The whitelist for the ``sort`` query parameter on
         *     the NetTrek reports and the Outreach lists (fa-web-app #917).
         * @enum {string}
         */
        ReportSortColumn: "first_name" | "middle_name" | "last_name" | "company" | "job_title" | "industry" | "secondary_industry" | "company_city" | "company_state" | "permanent_email" | "work_email" | "phone" | "linkedin_url" | "gender" | "graduation_year";
        /**
         * ReportSortDir
         * @enum {string}
         */
        ReportSortDir: "asc" | "desc";
        /**
         * ResetPasswordResponse
         * @description The one-time temporary password, shown to the super_admin exactly once.
         */
        ResetPasswordResponse: {
            /** Temp Password */
            temp_password: string;
        };
        /**
         * RoleAssign
         * @description Assign a canonical role to a user. ``role_name`` is validated against the
         *     RoleName enum, so an unknown role is a 422 before any query runs.
         */
        RoleAssign: {
            role_name: components["schemas"]["RoleName"];
        };
        /**
         * RoleGrants
         * @description A role and the capability codes it currently holds.
         *
         *     ``editable`` is False for the engineer (its grants are fixed — it always
         *     holds everything). ``label`` is the display name (``view_only`` → "Professor").
         */
        RoleGrants: {
            /** Role */
            role: string;
            /** Label */
            label: string;
            /** Editable */
            editable: boolean;
            /** Capabilities */
            capabilities: string[];
        };
        /**
         * RoleName
         * @enum {string}
         */
        RoleName: "engineer" | "super_admin" | "full_access" | "student" | "view_only";
        /**
         * SessionActiveResponse
         * @description Whether the caller's session is still the account's single active one.
         */
        SessionActiveResponse: {
            /** Active */
            active: boolean;
        };
        /**
         * SessionRevokeResult
         * @description Outcome of a revoke.
         *
         *     ``sessions_deleted`` counts ``auth.sessions`` rows removed (the Supabase
         *     half). ``access_revoked`` says whether the ``users.active_session_id``
         *     sentinel was stamped (our half) — i.e. whether any outstanding access token
         *     on that account was invalidated immediately rather than left to expire.
         *     ``self_revoked`` is true when the caller ended their own current session and
         *     is about to be signed out.
         */
        SessionRevokeResult: {
            /** Revoked */
            revoked: boolean;
            /** Sessions Deleted */
            sessions_deleted: number;
            /** Access Revoked */
            access_revoked: boolean;
            /** Self Revoked */
            self_revoked: boolean;
            /** User Id */
            user_id: number | null;
            /** Email */
            email: string | null;
        };
        /** SheetCandidate */
        SheetCandidate: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Graduation Year */
            graduation_year: number | null;
            /** Graduate Graduation Year */
            graduate_graduation_year: number | null;
            /** Is Alumni */
            is_alumni: boolean;
            /** Friend Id */
            friend_id: string | null;
            /** Current Employer */
            current_employer: string | null;
        };
        /** SheetCommitItem */
        SheetCommitItem: {
            /** Row */
            row: number;
            /**
             * Status
             * @enum {string}
             */
            status: "added" | "created_alumni" | "created_friend" | "already_attending" | "skipped" | "not_found" | "rejected";
            /** Alumni Id */
            alumni_id: number | null;
            /** Friend Id */
            friend_id: string | null;
            /** Name */
            name: string | null;
            /** Message */
            message: string | null;
        };
        /**
         * SheetCommitRequest
         * @description ``POST /events/{id}/attendees/sheet/commit`` body.
         */
        SheetCommitRequest: {
            /** Rows */
            rows: components["schemas"]["SheetCommitRow"][];
        };
        /** SheetCommitResult */
        SheetCommitResult: {
            /** Event Id */
            event_id: number;
            /** Added */
            added: number;
            /** Created Alumni */
            created_alumni: number;
            /** Created Friends */
            created_friends: number;
            /** Already Attending */
            already_attending: number;
            /** Skipped */
            skipped: number;
            /** Not Found */
            not_found: number;
            /** Rejected */
            rejected: number;
            /** Items */
            items: components["schemas"]["SheetCommitItem"][];
        };
        /** SheetCommitRow */
        SheetCommitRow: {
            /** Row */
            row: number;
            /**
             * Action
             * @enum {string}
             */
            action: "match" | "new_alumni" | "new_friend" | "skip";
            /** Alumni Id */
            alumni_id: number | null;
            /** First Name */
            first_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Company */
            company: string | null;
            /** Role */
            role: string | null;
            /** Email */
            email: string | null;
            /** Linkedin */
            linkedin: string | null;
            /** Ug Year */
            ug_year: number | null;
            /** Grad Year */
            grad_year: number | null;
            /** Net Id */
            net_id: string | null;
        };
        /**
         * SheetPreview
         * @description ``POST /events/{id}/attendees/sheet/preview`` — writes nothing.
         */
        SheetPreview: {
            /** Columns Ok */
            columns_ok: boolean;
            /** Header Errors */
            header_errors: string[];
            /** Ignored Columns */
            ignored_columns: string[];
            summary: components["schemas"]["SheetPreviewSummary"];
            /** Rows */
            rows: components["schemas"]["SheetPreviewRow"][];
            /** Warnings */
            warnings: string[];
        };
        /** SheetPreviewRow */
        SheetPreviewRow: {
            /** First Name */
            first_name: string | null;
            /** Last Name */
            last_name: string | null;
            /** Company */
            company: string | null;
            /** Role */
            role: string | null;
            /** Email */
            email: string | null;
            /** Focus */
            focus: string | null;
            /** Ug */
            ug: string | null;
            /** Ug Year */
            ug_year: number | null;
            /** Linkedin */
            linkedin: string | null;
            /** Grad */
            grad: string | null;
            /** Grad Year */
            grad_year: number | null;
            /** Net Id */
            net_id: string | null;
            /** Row */
            row: number;
            /**
             * Status
             * @enum {string}
             */
            status: "matched" | "ambiguous" | "new_alumni" | "new_friend" | "already_attending" | "invalid";
            /**
             * Action
             * @enum {string}
             */
            action: "match" | "new_alumni" | "new_friend" | "skip";
            /** Alumni Id */
            alumni_id: number | null;
            /**
             * Candidates
             * @default []
             */
            candidates: components["schemas"]["SheetCandidate"][];
            /**
             * Warnings
             * @default []
             */
            warnings: string[];
        };
        /** SheetPreviewSummary */
        SheetPreviewSummary: {
            /** Total Rows */
            total_rows: number;
            /** Matched */
            matched: number;
            /** Ambiguous */
            ambiguous: number;
            /** New Alumni */
            new_alumni: number;
            /** New Friend */
            new_friend: number;
            /** Already Attending */
            already_attending: number;
            /** Invalid */
            invalid: number;
        };
        /** StateCount */
        StateCount: {
            /** State */
            state: string;
            /** State Name */
            state_name: string;
            /** Alumni Count */
            alumni_count: number;
        };
        /** StateDetail */
        StateDetail: {
            /** State */
            state: string;
            /** State Name */
            state_name: string;
            /** Alumni Count */
            alumni_count: number;
            /** Cities */
            cities: components["schemas"]["CityCount"][];
            /** Employers */
            employers: components["schemas"]["EmployerCount"][];
            /** Industries */
            industries: components["schemas"]["IndustryCount"][];
            /** By Graduation Year */
            by_graduation_year: components["schemas"]["YearCount"][];
        };
        /**
         * StateRegionMap
         * @description The 50-states + DC -> region crosswalk, plus the valid region list.
         *
         *     ``region_by_state`` is keyed by the canonical FULL state name (matching
         *     :data:`app.core.us_states.STATE_NAME_BY_CODE`'s values), because that is the
         *     form the state values are normalized to before region is derived. Clients
         *     holding a 2-letter code should expand it to the full name before looking up.
         * @example {
         *       "region_by_state": {
         *         "California": "West",
         *         "Connecticut": "Northeast",
         *         "Florida": "Southeast",
         *         "Ohio": "Midwest",
         *         "Texas": "Southwest",
         *         "Utah": "Mountain West"
         *       },
         *       "regions": [
         *         "Northeast",
         *         "Southeast",
         *         "Midwest",
         *         "Southwest",
         *         "West",
         *         "Mountain West"
         *       ]
         *     }
         */
        StateRegionMap: {
            /**
             * Regions
             * @description The valid regions, in display order — the full option set for a Region dropdown.
             */
            regions: string[];
            /**
             * Region By State
             * @description Canonical full state name -> region, for all 50 states + DC. Every value is one of ``regions``.
             */
            region_by_state: {
                [key: string]: string;
            };
        };
        /**
         * StatusLabelCreate
         * @description Attach a canonical status label to an alumnus.
         */
        StatusLabelCreate: {
            /** Label */
            label: string;
        };
        /**
         * SupportContactCreate
         * @description Add a support contact (engineer only).
         */
        SupportContactCreate: {
            /** Role Label */
            role_label: string;
            /** Name */
            name: string;
            /** Email */
            email: string;
            /**
             * Sort Order
             * @default 0
             */
            sort_order: number;
        };
        /** SupportContactRead */
        SupportContactRead: {
            /** Support Contact Id */
            support_contact_id: number;
            /** Role Label */
            role_label: string;
            /** Name */
            name: string;
            /** Email */
            email: string;
            /** Sort Order */
            sort_order: number;
        };
        /**
         * SupportContactUpdate
         * @description Edit a support contact (engineer only). Only fields present are applied.
         */
        SupportContactUpdate: {
            /** Role Label */
            role_label?: string | null;
            /** Name */
            name?: string | null;
            /** Email */
            email?: string | null;
            /** Sort Order */
            sort_order?: number | null;
        };
        /**
         * SurveyAlumniResponse
         * @description One submission this alumnus made (`survey_responses`), any status.
         */
        SurveyAlumniResponse: {
            /** Survey Response Id */
            survey_response_id: number;
            /**
             * Submitted At
             * Format: date-time
             */
            submitted_at: string;
            /** Status */
            status: string;
            /** Field Count */
            field_count: number;
            /** Has Photo */
            has_photo: boolean;
            /**
             * Superseded
             * @default false
             */
            superseded: boolean;
            /** Blocks Resend */
            blocks_resend: boolean;
        };
        /**
         * SurveyAlumniSend
         * @description One survey email this alumnus was actually sent (`survey_send_log`).
         */
        SurveyAlumniSend: {
            /** Graduation Year */
            graduation_year: number;
            /** Cycle Seq */
            cycle_seq: number;
            /** Stage */
            stage: number;
            /** Stage Label */
            stage_label: string;
            /**
             * Sent At
             * Format: date-time
             */
            sent_at: string;
            /**
             * Superseded
             * @default false
             */
            superseded: boolean;
            /** Current Cycle */
            current_cycle: boolean;
        };
        /**
         * SurveyAlumniState
         * @description An alumnus's complete survey state, for the engineer to read BEFORE
         *     deciding whether a reset is warranted (#395).
         *
         *     A reset destroys nothing, but it is still usually unnecessary: someone can
         *     look blocked simply because they legitimately answered three months ago, and
         *     re-asking them then is a judgement call, not a repair. So the state is
         *     reported as facts (what went out, what came back, when, with what status,
         *     what a previous reset already superseded) plus `blocked_reasons` in plain
         *     words, rather than a single yes/no.
         */
        SurveyAlumniState: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Graduation Year */
            graduation_year: number | null;
            /** Email */
            email: string | null;
            /**
             * Archived
             * @default false
             */
            archived: boolean;
            /** Schedule Status */
            schedule_status: string | null;
            /** Schedule Start Date */
            schedule_start_date: string | null;
            /** Schedule Cycle Seq */
            schedule_cycle_seq: number | null;
            /** Sends */
            sends: components["schemas"]["SurveyAlumniSend"][];
            /** Responses */
            responses: components["schemas"]["SurveyAlumniResponse"][];
            /**
             * Reset Count
             * @default 0
             */
            reset_count: number;
            /** Last Reset At */
            last_reset_at: string | null;
            /** Blocked Reasons */
            blocked_reasons: string[];
        };
        /**
         * SurveyApplyRequest
         * @description Body of ``POST /survey/responses/{id}/apply`` (#657).
         *
         *     ``expected_submitted_at`` is the ``submitted_at`` the review queue showed the
         *     reviewer, sent back unchanged. A repeat submission merges into the pending
         *     row and moves its ``submitted_at`` (#655); if it no longer matches, the apply
         *     is refused with 409 and nothing is written, so a reviewer never approves
         *     answers they did not see. Timezone-aware only (the queue always sends one).
         *
         *     OPTIONAL FOR ONE RELEASE: the backend ships before the frontend, and the old
         *     frontend sends no body at all. Omitted (or no body) skips the check. Make it
         *     required once the frontend that sends it is in prod.
         */
        SurveyApplyRequest: {
            /** Expected Submitted At */
            expected_submitted_at?: string | null;
        };
        /**
         * SurveyApplyResult
         * @description What applying a staged response reports back (#646).
         *
         *     The apply itself is already done and committed — this is not a confirmation,
         *     it is the one thing the reviewer could not have known before clicking:
         *     ``duplicate_warnings`` is non-empty when the response RENAMED the alumnus into
         *     a collision with a live record (same first + last name and graduation year).
         *
         *     Warn-and-continue, matching the staff rename path this reuses (#627): two
         *     alumni genuinely can share a name and a year, and a marriage rename into a
         *     real collision is sometimes correct. Empty on every apply that didn't move
         *     ``first_name`` / ``last_name`` — the check isn't even run.
         *
         *     The endpoint used to be a bodyless 204. Consumers that ignore the body keep
         *     working; the frontend's generated client needs a regen.
         */
        SurveyApplyResult: {
            /**
             * Duplicate Warnings
             * @default []
             */
            duplicate_warnings: components["schemas"]["DuplicateWarning"][];
            /**
             * Photo Dropped
             * @default false
             */
            photo_dropped: boolean;
        };
        /**
         * SurveyBouncedAlum
         * @description One alumnus whose survey email PERMANENTLY bounced (fa-web-app #858).
         *
         *     From Resend's ``email.bounced`` webhook. Permanent ("hard") bounces only --
         *     a temporary one is stored but never listed. Listing someone here changes
         *     nothing about them; staff fix the address on the profile by hand.
         *
         *     One row per alumnus: their most recent permanent bounce for the year.
         */
        SurveyBouncedAlum: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Bounced Address */
            bounced_address: string | null;
            /** Bounce Subtype */
            bounce_subtype: string | null;
            /**
             * Bounced At
             * Format: date-time
             */
            bounced_at: string;
            /** Address Still On File */
            address_still_on_file: boolean | null;
        };
        /**
         * SurveyBouncedPage
         * @description The bounced list, capped, plus the size of the whole set (#858).
         *
         *     `total` counts every alumnus with a permanent bounce for the year, BEFORE
         *     `limit`, so the console can say "showing the first N of M" rather than pass
         *     a prefix off as the whole list.
         */
        SurveyBouncedPage: {
            /** Graduation Year */
            graduation_year: number;
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Items */
            items: components["schemas"]["SurveyBouncedAlum"][];
        };
        /** SurveyCampaignGroupAddRequest */
        SurveyCampaignGroupAddRequest: {
            /** Survey Campaign Id */
            survey_campaign_id: number;
        };
        /** SurveyCampaignGroupItem */
        SurveyCampaignGroupItem: {
            /** Survey Campaign Group Id */
            survey_campaign_group_id: number;
            /** Name */
            name: string;
            /** Created At */
            created_at: string | null;
            /** Campaigns */
            campaigns: components["schemas"]["SurveyCampaignHistoryItem"][];
            totals: components["schemas"]["SurveyCampaignGroupTotals"];
        };
        /**
         * SurveyCampaignGroupNameRequest
         * @description Create / rename a group.
         */
        SurveyCampaignGroupNameRequest: {
            /** Name */
            name: string;
        };
        /** SurveyCampaignGroupProgress */
        SurveyCampaignGroupProgress: {
            /** Survey Campaign Group Id */
            survey_campaign_group_id: number;
            /** Name */
            name: string;
            /** Created At */
            created_at: string | null;
            /** Rows */
            rows: components["schemas"]["SurveyCampaignProgressRow"][];
            totals: components["schemas"]["SurveyCampaignProgressTotals"];
        };
        /** SurveyCampaignGroupTotals */
        SurveyCampaignGroupTotals: {
            /** Campaigns */
            campaigns: number;
            /** Sent */
            sent: number;
            /** Opened */
            opened: number | null;
            /** Filled Out */
            filled_out: number;
            /** Bounced */
            bounced: number;
            /** Response Rate */
            response_rate: number | null;
        };
        /**
         * SurveyCampaignHistoryItem
         * @description One campaign (graduation year + cycle), live or frozen.
         *
         *     ``live`` campaigns are the one each year is running right now: their numbers
         *     are computed on this read with the Progress table's own rules. Frozen ones
         *     were saved when the cycle ended and never change.
         */
        SurveyCampaignHistoryItem: {
            /** Survey Campaign Id */
            survey_campaign_id: number;
            /** Graduation Year */
            graduation_year: number;
            /** Cycle Seq */
            cycle_seq: number;
            /** Label */
            label: string;
            /** Label Is Custom */
            label_is_custom: boolean;
            /** Start Date */
            start_date: string | null;
            /** End Date */
            end_date: string | null;
            /** Live */
            live: boolean;
            /** Status */
            status: string | null;
            /** Sent */
            sent: number;
            /** Opened */
            opened: number | null;
            /** Filled Out */
            filled_out: number;
            /** Bounced */
            bounced: number;
            /** Response Rate */
            response_rate: number | null;
            /** Frozen At */
            frozen_at: string | null;
        };
        /**
         * SurveyCampaignLabelUpdate
         * @description ``PATCH /survey/campaign-history/{id}``. Empty / null = default label.
         */
        SurveyCampaignLabelUpdate: {
            /** Label */
            label?: string | null;
        };
        /**
         * SurveyCampaignProgressRow
         * @description One campaign in a group, as a Campaign Progress row.
         *
         *     LIVE rows are computed on this read with the Progress table's own code.
         *     FROZEN rows were saved when the cycle ended. ``None`` means "not known"
         *     (rendered as a dash): campaigns frozen before the full row was saved have
         *     only ``recipients`` and ``replied``.
         */
        SurveyCampaignProgressRow: {
            /** Survey Campaign Id */
            survey_campaign_id: number;
            /** Graduation Year */
            graduation_year: number;
            /** Cycle Seq */
            cycle_seq: number;
            /** Label */
            label: string;
            /** Live */
            live: boolean;
            /** Status */
            status: string | null;
            /** Start Date */
            start_date: string | null;
            /** End Date */
            end_date: string | null;
            /** Recipients */
            recipients: number;
            /** Replied */
            replied: number;
            /** Confirmed */
            confirmed: number | null;
            /** No Reply Yet */
            no_reply_yet: number | null;
            /** Awaiting Review */
            awaiting_review: number | null;
            /** Applied */
            applied: number | null;
            /** Rejected */
            rejected: number | null;
            /** Non Responders */
            non_responders: number | null;
            /** Median Fill Seconds */
            median_fill_seconds: number | null;
        };
        /**
         * SurveyCampaignProgressTotals
         * @description The "All years" row: each column summed down the group, exactly as the
         *     Progress table totals. ``None`` when any campaign in the group lacks that
         *     column, so a total never silently leaves a campaign out. No median: a
         *     median of medians is true of no population (the table shows a dash).
         */
        SurveyCampaignProgressTotals: {
            /** Recipients */
            recipients: number;
            /** Replied */
            replied: number;
            /** Confirmed */
            confirmed: number | null;
            /** No Reply Yet */
            no_reply_yet: number | null;
            /** Awaiting Review */
            awaiting_review: number | null;
            /** Applied */
            applied: number | null;
            /** Rejected */
            rejected: number | null;
            /** Non Responders */
            non_responders: number | null;
        };
        /**
         * SurveyCampaignRoundProgress
         * @description One previous round on the Survey tab: every campaign whose cycle ended on
         *     ``ended_on`` (e.g. one "Start new cycle for all years" press), as a copy of
         *     the Campaign Progress table. Numbers only.
         */
        SurveyCampaignRoundProgress: {
            /**
             * Ended On
             * Format: date
             */
            ended_on: string;
            /** Rows */
            rows: components["schemas"]["SurveyCampaignProgressRow"][];
            totals: components["schemas"]["SurveyCampaignProgressTotals"];
        };
        /**
         * SurveyChange
         * @description One field an alum's response would change: what's on file vs submitted.
         */
        SurveyChange: {
            /** Field Key */
            field_key: string;
            /** Label */
            label: string;
            /** Before */
            before: string;
            /** After */
            after: string;
        };
        /**
         * SurveyHeldOutAlum
         * @description One alumnus this year's send is holding out, and why (#658).
         *
         *     `SurveyRecipientBreakdown` reports the exclusions as three counts. A count is
         *     not actionable: a cancelled-then-re-sent campaign told staff "1 already
         *     replied within the last year" and there was no way to find out who, so the
         *     cohort had to be searched by hand until she turned up. This is that same
         *     number with a name on it.
         *
         *     `alumni_id` is here because it is what the engineer's next call needs — the
         *     state/reset pair (`GET|POST /survey/alumni/{alumni_id}/...`) is keyed on it,
         *     and that reset is the only thing that makes a recent responder sendable again.
         */
        SurveyHeldOutAlum: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Reason */
            reason: string;
            /** Reason Label */
            reason_label: string;
            /** Last Reply At */
            last_reply_at: string | null;
        };
        /**
         * SurveyHeldOutPage
         * @description A page of the held-out list, plus the size of the whole set (#658).
         *
         *     `total` is the count BEFORE paging, and it is the number the console can
         *     check its own breakdown against: both come from the same predicates, so
         *     `total` for `reason="already_responded"` is
         *     `SurveyRecipientBreakdown.already_responded` by construction. If they ever
         *     differ, something has re-derived one of them and that is the bug.
         */
        SurveyHeldOutPage: {
            /** Graduation Year */
            graduation_year: number;
            /** Reason */
            reason: string | null;
            /** Total */
            total: number;
            /** Limit */
            limit: number;
            /** Offset */
            offset: number;
            /** Items */
            items: components["schemas"]["SurveyHeldOutAlum"][];
        };
        /**
         * SurveyMessageRead
         * @description The survey email's current copy, as the editor shows it.
         *
         *     Never blank: a missing row or an empty column resolves to the built-in
         *     default field by field, so `subject` / `intro` / `closing` here are always
         *     exactly what the next send would use.
         */
        SurveyMessageRead: {
            /** Subject */
            subject: string;
            /** Intro */
            intro: string;
            /** Closing */
            closing: string;
            /** On File Fields */
            on_file_fields: string[];
            /**
             * Reminder Note
             * @default
             */
            reminder_note: string;
            /** Is Customized */
            is_customized: boolean;
            /** Updated At */
            updated_at: string | null;
            /** Updated By Email */
            updated_by_email: string | null;
        };
        /**
         * SurveyMessageUpdate
         * @description Rewrite the survey email's copy (staff control, surveys-manage gated).
         *
         *     Every field is required and replaces what is stored — this is a whole-message
         *     save, not a patch, because the editor always submits the whole message and a
         *     partial save is indistinguishable from a field the user cleared.
         *
         *     Validated in `app/services/survey_message.py`: non-empty after trimming,
         *     within the length caps, no control or invisible characters (the subject is
         *     additionally single-line — a newline in a header is injection, not
         *     formatting), and every `on_file_fields` label must be one the email knows how
         *     to build. An unknown label is a 422 rather than a silently missing row.
         */
        SurveyMessageUpdate: {
            /** Subject */
            subject: string;
            /** Intro */
            intro: string;
            /** Closing */
            closing: string;
            /** On File Fields */
            on_file_fields: string[];
            /**
             * Reminder Note
             * @default
             */
            reminder_note: string;
        };
        /**
         * SurveyNewCyclePreview
         * @description What ``POST /survey/schedules/{year}/new-cycle`` WOULD do (#357).
         *
         *     Backs the confirmation staff see before starting the next annual campaign.
         *     Starting a cycle emails the whole eligible cohort again and cannot be
         *     undone, so the dialog states the blast size in real numbers rather than
         *     asking "are you sure?" about an abstraction.
         */
        SurveyNewCyclePreview: {
            /** Graduation Year */
            graduation_year: number;
            /** Current Cycle */
            current_cycle: number;
            /** Next Cycle */
            next_cycle: number;
            /** Current Status */
            current_status: string;
            /** Would Email */
            would_email: number;
            /** Previously Emailed */
            previously_emailed: number;
            /**
             * Already Restarted
             * @default false
             */
            already_restarted: boolean;
            /** Restarted On */
            restarted_on: string | null;
        };
        /**
         * SurveyNewCycleRequest
         * @description Start the next survey campaign for a graduation year (#357).
         *
         *     Carries only the new start date — the cycle number is server-assigned, never
         *     client-supplied, so a caller can neither skip a cycle nor re-open an old one
         *     and re-email against its log.
         */
        SurveyNewCycleRequest: {
            /**
             * Start Date
             * Format: date
             */
            start_date: string;
            /**
             * Force
             * @default false
             */
            force: boolean;
        };
        /**
         * SurveyNonResponder
         * @description One alum who needs manual follow-up (#359): they received every email of
         *     their year's current campaign and never replied.
         *
         *     Enough to act on — a name and an address — and nothing more. The count alone
         *     (``SurveyScheduleItem.non_responders``) tells staff there is work; this tells
         *     them who to call.
         */
        SurveyNonResponder: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Email */
            email: string | null;
            /** Last Sent At */
            last_sent_at: string | null;
        };
        /**
         * SurveyOneOffPreview
         * @description What "Send survey" on a profile would do for this alum, before it does it.
         *
         *     The confirm dialog shows ``name`` and ``email`` (the ONE address the email
         *     goes to, personal first then work), and ``last_sent_at`` as the "Last sent
         *     on <date>" warning. When ``can_send`` is false the button is disabled and
         *     ``reason`` says why in plain words; ``reason_code`` is the stable key.
         */
        SurveyOneOffPreview: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Graduation Year */
            graduation_year: number | null;
            /** Email */
            email: string | null;
            /** Email Source */
            email_source: string | null;
            /** Can Send */
            can_send: boolean;
            /** Reason Code */
            reason_code: string | null;
            /** Reason */
            reason: string | null;
            /** Last Sent At */
            last_sent_at: string | null;
            /** Last Replied At */
            last_replied_at: string | null;
        };
        /**
         * SurveyOneOffResult
         * @description A one-off survey email that Resend accepted.
         */
        SurveyOneOffResult: {
            /** Alumni Id */
            alumni_id: number;
            /** Email */
            email: string;
            /** Email Source */
            email_source: string;
            /**
             * Sent At
             * Format: date-time
             */
            sent_at: string;
            /**
             * Reminders Scheduled
             * @default true
             */
            reminders_scheduled: boolean;
        };
        /**
         * SurveyOneOffSendRequest
         * @description Optional body of ``POST /survey/alumni/{alumni_id}/one-off``.
         *
         *     ``confirm_resend`` must be true to email someone who was sent a survey (class
         *     or one-off) in the last 24 hours; without it that send is refused with a 409
         *     whose ``error.code`` is ``resend_confirm_required`` and whose
         *     ``error.last_sent_at`` is the previous send. An empty body (or ``{}``) means
         *     "not confirmed".
         */
        SurveyOneOffSendRequest: {
            /**
             * Confirm Resend
             * @default false
             */
            confirm_resend: boolean;
        };
        /**
         * SurveyRead
         * @description One row of the profile's Surveys tab.
         *
         *     Mostly NOT a stored row: `profile._derive_survey_history` builds these from
         *     `survey_responses` / `survey_send_log` / `survey_schedule`, plus any legacy
         *     `surveys` rows. Derived rows carry a synthetic `survey_id` (0 or negative) —
         *     it is a list key only, never a handle to fetch or mutate. See
         *     `models.crm.Survey` before adding a write path.
         */
        SurveyRead: {
            /** Survey Id */
            survey_id: number;
            /** Survey Year */
            survey_year: number | null;
            /** Survey Due Date */
            survey_due_date: string | null;
            /** Completed */
            completed: boolean;
            /** Completed At */
            completed_at: string | null;
            /** Survey Status */
            survey_status: string | null;
            /** Survey Notes */
            survey_notes: string | null;
        };
        /**
         * SurveyRecipientBreakdown
         * @description Who a year's survey reaches, and who it does not — the console's one
         *     account of a cohort (#392).
         *
         *     The buckets PARTITION the year's alumni (is_alumni, not archived)::
         *
         *         cohort_total = suppressed + already_responded + unreachable + eligible
         *         recipients   = eligible - duplicate_emails
         *
         *     Every consumer reads these same numbers — the year picker, the send
         *     confirmation, and the send result — because they are produced by the same
         *     queries the send itself runs. Deriving a count separately from the send is
         *     the standing bug in this area: the console reports a figure, a different
         *     number goes out, and nobody can tell which was wrong.
         *
         *     `suppressed` and `unreachable` are SEPARATE and must stay that way in the UI.
         *     Deceased / Do Not Contact is a decision to honour; no usable address is a gap
         *     to close. Summing them into one "not emailed" total would either hide real
         *     gaps or put Do Not Contact alumni on a chase list.
         */
        SurveyRecipientBreakdown: {
            /** Graduation Year */
            graduation_year: number;
            /** Cohort Total */
            cohort_total: number;
            /** Suppressed */
            suppressed: number;
            /** Already Responded */
            already_responded: number;
            /** Unreachable */
            unreachable: number;
            /** Eligible */
            eligible: number;
            /** Duplicate Emails */
            duplicate_emails: number;
            /** Recipients */
            recipients: number;
            /** Work Email Fallback */
            work_email_fallback: number;
        };
        /**
         * SurveyResetResult
         * @description What a per-alumnus reset did (#395, revised 2026-08-05).
         *
         *     NOTHING IS DELETED. The counts say what stopped counting toward eligibility
         *     and — just as importantly — what is still there, because the operator has to
         *     be able to see that their answers survived. A reset that found nothing
         *     succeeds and reports zeros.
         */
        SurveyResetResult: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Reset Seq */
            reset_seq: number;
            /** Sends Superseded */
            sends_superseded: number;
            /** Responses Superseded */
            responses_superseded: number;
            /** Responses Preserved */
            responses_preserved: number;
            /** Pending Preserved */
            pending_preserved: number;
        };
        /**
         * SurveyRespondInfo
         * @description The alum's current on-file info for the public confirm page, resolved from
         *     a survey token. `fields` is keyed by the frontend's SURVEY_FIELDS keys
         *     (`table.column`), mirroring the sample-alum shape so the page can drop it in.
         */
        SurveyRespondInfo: {
            /** First Name */
            first_name: string;
            /** Full Name */
            full_name: string;
            /** Fields */
            fields: {
                [key: string]: string;
            };
            support_contact: components["schemas"]["SurveySupportContact"] | null;
        };
        /**
         * SurveyResponder
         * @description One alum behind a progress count (#836) — who, and (for the median
         *     hover) how long they took.
         *
         *     Deliberately narrower than :class:`SurveyNonResponder`: the Progress tab
         *     only needs to put a name to a number, and nobody has to be contacted from
         *     it, so no address or reply content is carried.
         *
         *     ``fill_seconds`` is the time to SHOW this alum in the "Median time to
         *     complete" hover (#543 follow-on): the same representative value the median
         *     is built over, per person. It is ``None`` whenever the alum has no usable
         *     recorded time for this cycle — a confirmation carries no timer, and history
         *     predating the column was never backfilled — and for the whole ``confirmed``
         *     list, which the median does not cover. The hover simply omits the null ones.
         */
        SurveyResponder: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Fill Seconds */
            fill_seconds: number | null;
        };
        /**
         * SurveyResponders
         * @description The people behind ``SurveyScheduleItem.replied`` and ``.confirmed`` (#836).
         *
         *     Same population rules as those counts, by construction — both are read off
         *     the same current-cycle send rows and the same reply predicate — so
         *     ``len(replied)`` equals the ``replied`` count and ``len(confirmed)`` the
         *     ``confirmed`` one. Everyone in ``confirmed`` is also in ``replied``. Each
         *     list is sorted by name.
         */
        SurveyResponders: {
            /** Replied */
            replied: components["schemas"]["SurveyResponder"][];
            /** Confirmed */
            confirmed: components["schemas"]["SurveyResponder"][];
        };
        /**
         * SurveyResponseItem
         * @description One pending response for the admin review queue, with its diff.
         */
        SurveyResponseItem: {
            /** Survey Response Id */
            survey_response_id: number;
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Submitted At */
            submitted_at: string;
            /** Changes */
            changes: components["schemas"]["SurveyChange"][];
            /** Photo Preview Url */
            photo_preview_url: string | null;
            /** Comments */
            comments: string | null;
        };
        /**
         * SurveyScheduleBulkRequest
         * @description Create/replace the auto-send schedule for many graduation years at once
         *     (#542). Lets an admin schedule every class from one dialog instead of one at
         *     a time. A duplicate ``graduation_year`` in the list resolves to a single
         *     row — last one wins.
         */
        SurveyScheduleBulkRequest: {
            /** Schedules */
            schedules: components["schemas"]["SurveyScheduleCreateRequest"][];
        };
        /**
         * SurveyScheduleCancelAllResult
         * @description Outcome of the engineer kill switch (``POST /survey/schedules/cancel-all``).
         *
         *     Reports exactly what was stopped so the console can say so honestly rather
         *     than claiming a blanket success: ``cancelled`` is the number of campaigns
         *     moved to ``cancelled``, and ``graduation_years`` names them. Both are empty /
         *     0 when nothing was running — the call is idempotent.
         */
        SurveyScheduleCancelAllResult: {
            /** Cancelled */
            cancelled: number;
            /** Graduation Years */
            graduation_years: number[];
        };
        /**
         * SurveyScheduleCreateRequest
         * @description Create/replace the auto-send schedule for a graduation year (#542).
         */
        SurveyScheduleCreateRequest: {
            /** Graduation Year */
            graduation_year: number;
            /**
             * Start Date
             * Format: date
             */
            start_date: string;
        };
        /**
         * SurveyScheduleDeleteResult
         * @description Outcome of removing a campaign (``DELETE /survey/schedules/{year}``, #398).
         *
         *     Only the ``survey_schedule`` row goes, whatever the campaign's status. Every
         *     number here is a KEPT count, because the reasonable assumption about a button
         *     labelled "delete campaign" is that the emails and the alumni's submitted
         *     answers went with it. They did not — they were RETIRED, which is a statement
         *     about what the next campaign for this year can see, not about what is in the
         *     database — and the console says the numbers out loud rather than leaving the
         *     assumption standing.
         */
        SurveyScheduleDeleteResult: {
            /** Graduation Year */
            graduation_year: number;
            /** Previous Status */
            previous_status: string;
            /** Retired Cycle */
            retired_cycle: number;
            /** Next Cycle */
            next_cycle: number;
            /** Emails Retired */
            emails_retired: number;
            /** Responses Kept */
            responses_kept: number;
        };
        /**
         * SurveyScheduleItem
         * @description One survey schedule + how many emails each stage has sent so far.
         */
        SurveyScheduleItem: {
            /** Survey Schedule Id */
            survey_schedule_id: number;
            /** Graduation Year */
            graduation_year: number;
            /**
             * Start Date
             * Format: date
             */
            start_date: string;
            /** Status */
            status: string;
            /**
             * Cycle Seq
             * @default 1
             */
            cycle_seq: number;
            /** Last Run At */
            last_run_at: string | null;
            /** Last Sent At */
            last_sent_at: string | null;
            /** Created At */
            created_at: string | null;
            /** Created By */
            created_by: string | null;
            /** Paused At */
            paused_at: string | null;
            /** Next Stage */
            next_stage: number | null;
            /** Next Send Date */
            next_send_date: string | null;
            /** Next Send Count */
            next_send_count: number | null;
            /**
             * Sent Initial
             * @default 0
             */
            sent_initial: number;
            /**
             * Sent Reminder 1
             * @default 0
             */
            sent_reminder_1: number;
            /**
             * Sent Reminder 2
             * @default 0
             */
            sent_reminder_2: number;
            /**
             * Non Responders
             * @default 0
             */
            non_responders: number;
            /**
             * Emails Sent All Time
             * @default 0
             */
            emails_sent_all_time: number;
            /**
             * Recipients
             * @default 0
             */
            recipients: number;
            /**
             * Replied
             * @default 0
             */
            replied: number;
            /**
             * Awaiting Review
             * @default 0
             */
            awaiting_review: number;
            /**
             * Applied
             * @default 0
             */
            applied: number;
            /**
             * Rejected
             * @default 0
             */
            rejected: number;
            /**
             * Confirmed
             * @default 0
             */
            confirmed: number;
            /** Median Fill Seconds */
            median_fill_seconds: number | null;
        };
        /**
         * SurveySchedulePauseAllResult
         * @description Outcome of the engineer blanket pause (``POST /survey/schedules/pause-all``).
         *
         *     Same shape and contract as :class:`SurveyScheduleCancelAllResult` — the two
         *     controls sit together in the console — but reports what was PAUSED, which is
         *     reversible: every year named here can be resumed and will pick its cadence up
         *     where it left off. Both fields are empty / 0 when nothing was running; the
         *     call is idempotent.
         */
        SurveySchedulePauseAllResult: {
            /** Paused */
            paused: number;
            /** Graduation Years */
            graduation_years: number[];
        };
        /**
         * SurveyScheduleRunItem
         * @description What one due schedule did on this cron run.
         */
        SurveyScheduleRunItem: {
            /** Graduation Year */
            graduation_year: number;
            /** Stage */
            stage: number | null;
            /** Sent */
            sent: number;
            /** Remaining */
            remaining: number;
            /** Retry After Seconds */
            retry_after_seconds: number | null;
            /** Non Responders */
            non_responders: number | null;
        };
        /**
         * SurveyScheduleRunSummary
         * @description Summary of a cron run over every due schedule.
         */
        SurveyScheduleRunSummary: {
            /** Ran */
            ran: components["schemas"]["SurveyScheduleRunItem"][];
            /**
             * Skipped Locked
             * @default false
             */
            skipped_locked: boolean;
            /**
             * One Off Reminders Sent
             * @default 0
             */
            one_off_reminders_sent: number;
        };
        /**
         * SurveySendConfigItem
         * @description The account-wide send cap the scheduler paces against. When ``enabled``,
         *     the daily cron sends at most ``daily_limit`` emails per UTC day and
         *     ``monthly_limit`` per calendar month across every graduation year, spreading
         *     a big cohort over several days. When disabled there is no internal cap —
         *     sends are limited only by Resend.
         */
        SurveySendConfigItem: {
            /** Enabled */
            enabled: boolean;
            /** Daily Limit */
            daily_limit: number;
            /** Monthly Limit */
            monthly_limit: number;
        };
        /**
         * SurveySendConfigUpdateRequest
         * @description Update the send cap (in-console admin control). ``enabled`` false turns
         *     the cap off (e.g. after upgrading the Resend plan).
         */
        SurveySendConfigUpdateRequest: {
            /** Enabled */
            enabled: boolean;
            /** Daily Limit */
            daily_limit: number;
            /** Monthly Limit */
            monthly_limit: number;
        };
        /**
         * SurveySendResult
         * @description Summary returned by the send endpoint.
         *
         *     `dry_run=True` prepares (and counts) everything but sends nothing — the safe
         *     default. `prepared` is how many emails were built for this call (capped by
         *     the daily limit); `sent` is how many actually went to Resend; `remaining` is
         *     recipients left over for a later day under the cap.
         */
        SurveySendResult: {
            /** Graduation Year */
            graduation_year: number;
            /** Total Recipients */
            total_recipients: number;
            /** Prepared */
            prepared: number;
            /** Sent */
            sent: number;
            /** Remaining */
            remaining: number;
            /** Dry Run */
            dry_run: boolean;
            /** Retry After Seconds */
            retry_after_seconds: number | null;
            /** Sample */
            sample: components["schemas"]["SurveySendSample"][];
            /**
             * Stage Complete
             * @default false
             */
            stage_complete: boolean;
            /**
             * Campaign Created
             * @default false
             */
            campaign_created: boolean;
            breakdown: components["schemas"]["SurveyRecipientBreakdown"] | null;
            /** Budget Remaining */
            budget_remaining: number | null;
            /**
             * Budget Limited
             * @default false
             */
            budget_limited: boolean;
        };
        /**
         * SurveySendSample
         * @description One prepared recipient, surfaced in a dry-run so staff can eyeball it.
         */
        SurveySendSample: {
            /** Email */
            email: string;
            /** Link */
            link: string;
            /**
             * Email Source
             * @default personal
             */
            email_source: string;
        };
        /**
         * SurveySubmitRequest
         * @description The alum's submitted values, keyed by survey field keys (`table.column`).
         *     Only recognized survey fields are kept; anything else is ignored.
         */
        SurveySubmitRequest: {
            /** Fields */
            fields: {
                [key: string]: string;
            };
            /**
             * Has Photo
             * @default false
             */
            has_photo: boolean;
            /**
             * Confirmed Only
             * @default false
             */
            confirmed_only: boolean;
            /** Fill Seconds */
            fill_seconds?: number | null;
            /** Comments */
            comments?: string | null;
        };
        /**
         * SurveySubmitResult
         * @description Outcome of a submit — how many changes were staged for review.
         *
         *     `survey_response_id` is the id of the staged row (None when nothing was
         *     staged); the public survey page uses it to attach an optional profile photo
         *     via `POST /survey/respond/{token}/photo`. After a repeat submission that is
         *     the existing pending row it merged into, and `change_count` is the fields now
         *     on that row (#655).
         */
        SurveySubmitResult: {
            /** Staged */
            staged: boolean;
            /** Change Count */
            change_count: number;
            /** Survey Response Id */
            survey_response_id: number | null;
            /**
             * Confirmed
             * @default false
             */
            confirmed: boolean;
        };
        /**
         * SurveySupportContact
         * @description Who a survey respondent may email directly (#774) — a NAME and an ADDRESS,
         *     and deliberately nothing else.
         *
         *     ⚠️ THIS IS A NARROW, DELIBERATE EXCEPTION to the support-contacts privacy
         *     rule, not an oversight. `app/api/routes/support.py` says there is
         *     "deliberately NO unauthenticated endpoint, so these names/emails are never
         *     exposed on the public login page", and that still holds: the rule protects a
         *     surface anyone on the internet can load. This one rides on
         *     `GET /survey/respond/{token}`, which needs a valid HMAC-signed survey token
         *     we mailed to one alum, and it carries exactly ONE contact — the row the
         *     engineer labelled for the survey — never the list.
         *
         *     So the exposure is one chosen person's work name and work address, to someone
         *     already holding a link addressed to them, on the page that asks them to reply.
         *     Keep it that way: no `support_contact_id`, no `role_label`, no `sort_order`,
         *     no second contact. Those would turn a mailbox we are advertising back into
         *     the staff directory the rule exists to protect.
         */
        SurveySupportContact: {
            /** Name */
            name: string;
            /** Email */
            email: string;
        };
        /**
         * SurveyUnreachableAlum
         * @description One alumnus this campaign cannot email (#392).
         *
         *     The count made actionable, mirroring `SurveyNonResponder`: staff need names
         *     and the offending values, not a number. The reason separates "we have never
         *     had an address" from "the address we hold is unusable" — the second is often
         *     a typo fixable straight from this list.
         *
         *     Never contains a suppressed (Deceased / Do Not Contact) alumnus.
         */
        SurveyUnreachableAlum: {
            /** Alumni Id */
            alumni_id: number;
            /** Name */
            name: string;
            /** Reason */
            reason: string;
            /** Reason Label */
            reason_label: string;
            /** Personal Email */
            personal_email: string | null;
            /** Work Email */
            work_email: string | null;
        };
        /**
         * SurveyUsage
         * @description Real Resend send usage for the console's daily/monthly tallies — emails
         *     actually sent today and this calendar month, counted from `survey_send_log`
         *     plus the staff job-posting digest's send log (same Resend quota, #567).
         *     NOT from the audit trail: an engineer actor's audit row is rerouted to
         *     `engineer_action_log`, which left the meter reading zero. UTC day/month
         *     boundaries, matching the rest of the app's date filtering.
         */
        SurveyUsage: {
            /** Sent Today */
            sent_today: number;
            /** Sent This Month */
            sent_this_month: number;
        };
        /**
         * TagCreate
         * @description Attach a canonical engagement tag to an alumnus.
         */
        TagCreate: {
            /** Tag */
            tag: string;
        };
        /**
         * TaskCompleteUpdate
         * @description Toggle a task's completion state.
         */
        TaskCompleteUpdate: {
            /** Completed */
            completed: boolean;
        };
        /**
         * TaskCreate
         * @description Create a follow-up task (Tasks tab).
         */
        TaskCreate: {
            /** Task Title */
            task_title: string;
            /** Due Date */
            due_date?: string | null;
            /** Task Notes */
            task_notes?: string | null;
        };
        /** TaskRead */
        TaskRead: {
            /** Follow Up Task Id */
            follow_up_task_id: number;
            /** Task Title */
            task_title: string | null;
            /** Due Date */
            due_date: string | null;
            /** Completed */
            completed: boolean;
            /** Completed At */
            completed_at: string | null;
            /** Task Notes */
            task_notes: string | null;
            /** Assigned To */
            assigned_to: string | null;
        };
        /** TopCity */
        TopCity: {
            /** City */
            city: string;
            /** State */
            state: string;
            /** Count */
            count: number;
        };
        /**
         * UpdateUserNameRequest
         * @description Edit a user's name. Both fields optional; same NAME rules (≤100 chars).
         *     Only keys present in the body (``exclude_unset``) are applied — so a client
         *     can clear a name by sending ``null``, or leave it untouched by omitting it.
         *     ``extra='forbid'`` rejects unknown keys (notably ``active``, which has its own
         *     endpoint).
         */
        UpdateUserNameRequest: {
            /** First Name */
            first_name?: string | null;
            /** Last Name */
            last_name?: string | null;
        };
        /**
         * UserActiveUpdate
         * @description Activate or deactivate an existing user account.
         *
         *     Deactivation is the REVERSIBLE way to remove access: it flips
         *     ``users.active`` to false, which the auth dependency layer enforces — a
         *     deactivated user is blocked (403) on every authenticated route but keeps
         *     their row, roles, and history and can be reactivated later. To remove an
         *     account permanently instead, use DELETE ``/users/{id}``.
         */
        UserActiveUpdate: {
            /** Active */
            active: boolean;
        };
        /**
         * UserContext
         * @description An authenticated user resolved against the database, with roles.
         *
         *     This is the object authorization decisions are made from — `roles` comes
         *     from the `user_roles` table, never from the token.
         */
        UserContext: {
            /** User Id */
            user_id: number;
            /**
             * Auth User Id
             * Format: uuid
             */
            auth_user_id: string;
            /** Email */
            email: string | null;
            /** First Name */
            first_name: string | null;
            /** Last Name */
            last_name: string | null;
            /**
             * Roles
             * @default []
             */
            roles: string[];
            /**
             * Capabilities
             * @default []
             */
            capabilities: string[];
            /**
             * Must Change Password
             * @default false
             */
            must_change_password: boolean;
            /** Session Id */
            session_id: string | null;
            /** Active Session Id */
            active_session_id: string | null;
        };
        /** ValidationError */
        ValidationError: {
            /** Location */
            loc: (string | number)[];
            /** Message */
            msg: string;
            /** Error Type */
            type: string;
            /** Input */
            input: unknown;
            /** Context */
            ctx: Record<string, never>;
        };
        /**
         * VocabularyCategory
         * @enum {string}
         */
        VocabularyCategory: "industry" | "event_type" | "attendance_status" | "interaction_type";
        /**
         * VocabularyTermCreate
         * @description Create a vocabulary term. ``category`` must be one of the known
         *     categories (422 otherwise); ``value`` is trimmed and length-checked.
         */
        VocabularyTermCreate: {
            category: components["schemas"]["VocabularyCategory"];
            /** Value */
            value: string;
            /**
             * Sort Order
             * @default 0
             */
            sort_order: number;
        };
        /** VocabularyTermRead */
        VocabularyTermRead: {
            /** Term Id */
            term_id: number;
            /** Category */
            category: string;
            /** Value */
            value: string;
            /** Sort Order */
            sort_order: number;
            /** Active */
            active: boolean;
        };
        /**
         * VocabularyTermUpdate
         * @description Edit a term. Any subset of fields; only those present are applied
         *     (``exclude_unset``). ``category`` is immutable, so it is not editable here.
         */
        VocabularyTermUpdate: {
            /** Value */
            value?: string | null;
            /** Sort Order */
            sort_order?: number | null;
            /** Active */
            active?: boolean | null;
        };
        /** YearCount */
        YearCount: {
            /** Year */
            year: number;
            /** Count */
            count: number;
        };
        /** EducationCreate */
        app__schemas__alumni__EducationCreate: {
            /** University */
            university?: string | null;
            /** College */
            college?: string | null;
            /** Department */
            department?: string | null;
            /** Degree */
            degree?: string | null;
            /** Major */
            major?: string | null;
            /** Degree Status */
            degree_status?: string | null;
            /** Degree Year */
            degree_year?: number | null;
        };
        /**
         * LeadershipCreate
         * @description A student finance-society leadership role -> one
         *     ``finance_society_leadership`` row. ``leadership_role`` is required on that
         *     model; ``role_year`` is optional.
         */
        app__schemas__alumni__LeadershipCreate: {
            /** Leadership Role */
            leadership_role?: string | null;
            /** Role Year */
            role_year?: number | null;
        };
        /**
         * EducationCreate
         * @description Add an education entry to an alumnus's record (Education panel).
         */
        app__schemas__profile__EducationCreate: {
            /** University */
            university?: string | null;
            /** College */
            college?: string | null;
            /** Department */
            department?: string | null;
            /** Degree */
            degree?: string | null;
            /** Major */
            major?: string | null;
            /** Degree Status */
            degree_status?: string | null;
            /** Degree Year */
            degree_year?: number | null;
        };
        /**
         * LeadershipCreate
         * @description Add a Finance Society leadership entry to an alumnus's record.
         */
        app__schemas__profile__LeadershipCreate: {
            /** Leadership Role */
            leadership_role: string;
            /** Role Year */
            role_year?: number | null;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    health_health_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HealthResponse"];
                };
            };
        };
    };
    health_db_health_db_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DBHealthResponse"];
                };
            };
            /** @description Service Unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    maintenance_status_maintenance_status_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MaintenanceStatus"];
                };
            };
        };
    };
    get_maintenance_state_maintenance_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MaintenanceState"];
                };
            };
        };
    };
    enable_maintenance_maintenance_enable_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["MaintenanceEnableRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MaintenanceEnableResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    disable_maintenance_maintenance_disable_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MaintenanceState"];
                };
            };
        };
    };
    me_auth_me_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AuthenticatedUser"];
                };
            };
        };
    };
    context_auth_context_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserContext"];
                };
            };
        };
    };
    record_login_auth_login_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["LoginContext"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginRecordedResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    session_active_auth_session_active_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionActiveResponse"];
                };
            };
        };
    };
    logout_auth_logout_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LogoutResponse"];
                };
            };
        };
    };
    password_complete_auth_password_complete_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PasswordCompleteResponse"];
                };
            };
        };
    };
    password_change_auth_password_change_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordChangeRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PasswordCompleteResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    login_precheck_auth_login_precheck_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginPrecheckRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginThrottleStatus"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    login_record_auth_login_record_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRecordRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginThrottleStatus"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_alumni_alumni_get: {
        parameters: {
            query?: {
                /** @description Free-text search over names, external ids, designations, current employer / title / city / state / country / industry and past employers. Tolerant of case, accents, punctuation, spacing ('newyork' finds New York) and misspellings ('goldman schs' finds Goldman Sachs). Filler words are ignored; 'at <x>' narrows to employers and 'in <x>' to places/industries. */
                q?: string | null;
                /** @description Net ID — case-insensitive partial match. */
                net_id?: string | null;
                /** @description First name — case-insensitive partial match. */
                first_name?: string | null;
                /** @description Last name — case-insensitive partial match. */
                last_name?: string | null;
                /** @description Preferred first name — case-insensitive partial match. */
                preferred_name?: string | null;
                /** @description Email (personal or work) — case-insensitive partial match. */
                email?: string | null;
                graduation_year?: number | null;
                grad_year_min?: number | null;
                grad_year_max?: number | null;
                /** @description 'Class of' year, from (inclusive). */
                graduation_class_min?: number | null;
                /** @description 'Class of' year, to (inclusive). */
                graduation_class_max?: number | null;
                /** @description Filter by deceased flag. */
                deceased?: boolean | null;
                /** @description Gender facet (#360): 'M' or 'F'. Combinable with the industry filter (and every other filter). Matches on the first letter of the stored gender value, so 'Male'/'M' and 'Female'/'F' both match. */
                gender?: ("M" | "F") | null;
                /** @description Industry-bucket facet (#351/#352) for the dashboard drill-downs: 'unknown' — alumni with a blank/missing primary industry; 'other' — alumni whose primary industry is NOT one of the canonical finance industries (the 'Other' bucket). Distinct from the exact 'industry' facet, which matches a specific industry name. */
                industry_group?: ("unknown" | "other") | null;
                /** @description Current employer(s) — repeatable (OR), exact match. */
                employer?: string[] | null;
                /** @description Prior employer(s) from employment history — repeatable. */
                past_employer?: string[] | null;
                /** @description PRIMARY industry / work area — repeatable (OR), exact match. Narrowed to the primary column (#584): it no longer also matches the secondary industry — use 'secondary_industry' for that. */
                industry?: string[] | null;
                /** @description SECONDARY industry / work area (#584) — repeatable (OR), exact match. Combined with 'industry' it AND-s: primary is X AND secondary is Y. */
                secondary_industry?: string[] | null;
                /** @description SECONDARY industry GROUP (fa-web-app#936) — repeatable (OR). Matches every stored spelling that folds into the named group: case and spacing are ignored, detail after ' - ', ':', ',' or '(' is dropped, a known name followed by more words folds into it, and anything starting with 'Healthcare' is Healthcare. The same grouping the dashboard's Other table counts with. */
                secondary_industry_group?: string[] | null;
                /** @description Only alumni with NO current secondary industry (blank or unset) — the 'No secondary industry' row of the dashboard's Other table (fa-web-app#936). OR-ed with 'secondary_industry_group' when both are given. */
                no_secondary_industry?: boolean;
                /** @description Current job title(s) — repeatable, exact match. */
                title?: string[] | null;
                /** @description Seniority level(s) — repeatable, exact match. */
                seniority?: string[] | null;
                /** @description Employment status(es) (#584) — repeatable (OR), exact match. Canonical values: Full-time, Part-time, Self-Employed, Graduate Student, Military, Not in the Labor Force, Unemployed, Unknown. The column is free text and also holds off-list legacy values, so anything on file is accepted; 'filter-options.employment_statuses' lists what actually exists in the data. */
                employment_status?: string[] | null;
                /** @description Current city/cities — repeatable, exact match. */
                city?: string[] | null;
                /** @description Current state(s) — repeatable, exact match. */
                state?: string[] | null;
                /** @description Current work country/countries — repeatable, exact match. */
                country?: string[] | null;
                /** @description US region(s) derived from the work state (#283) — repeatable, exact match. Same stored value the geography map shades by. */
                region?: string[] | null;
                /** @description Prior job title(s) from employment history — repeatable. */
                past_title?: string[] | null;
                /** @description University/universities from education history — repeatable. */
                university?: string[] | null;
                /** @description Degree(s) from education history — repeatable, exact match. Distinct from 'graduate_degree', which only asks whether the alumnus holds one at all. */
                degree?: string[] | null;
                /** @description Major(s) from education history — repeatable, exact match. */
                major?: string[] | null;
                /** @description Held any role covering this calendar year. A history row with no end year counts as still running. */
                worked_in_year?: number | null;
                /** @description Engagement tag(s) — repeatable, exact match. */
                tag?: string[] | null;
                /** @description Status label(s) — repeatable, exact match. */
                status_label?: string[] | null;
                /** @description Finance Society leadership role(s) — repeatable. */
                leadership_role?: string[] | null;
                /** @description Survey status value(s) — repeatable, exact match. */
                survey_status?: string[] | null;
                /** @description 'Needs surveying' view (admin tier and up only): alumni DUE for the biennial survey — never completed one, or whose most-recent completion is older than 2 years. The 2-year threshold is computed server-side. Forbidden for student / view_only roles (403). */
                needs_survey?: boolean;
                /** @description Only alumni with an interaction on/after this date. */
                contacted_after?: string | null;
                /** @description Only alumni NOT contacted since this date (stale). */
                contacted_before?: string | null;
                /** @description Only alumni with no logged interactions. */
                never_contacted?: boolean;
                /** @description Only alumni who attended at least one event. */
                attended_event?: boolean;
                /** @description Only alumni who served as a guest speaker at an event held on/after this date (matches the dashboard 'Guest speakers this month' KPI). */
                spoke_after?: string | null;
                /** @description Only alumni who served as a guest speaker at an event held on/before this date. */
                spoke_before?: string | null;
                /** @description Only PIFF donors. */
                donor?: boolean;
                /** @description Only alumni willing to mentor. */
                mentor_willing?: boolean;
                /** @description Only alumni willing to guest speak. */
                guest_speaker_willing?: boolean;
                /** @description Only alumni holding the CFP designation. */
                cfp?: boolean;
                /** @description Only alumni holding the CFA designation. */
                cfa?: boolean;
                /** @description Only alumni holding the CPA designation. */
                cpa?: boolean;
                /** @description Professional-designation filter (#404): repeatable or comma-separated, values among CFP, CFA, CPA (case-insensitive). Returns alumni holding ANY of the requested designations (OR). An unknown value is a 422. */
                designations?: string[] | null;
                /** @description Only alumni with a graduate degree recorded. */
                graduate_degree?: boolean;
                /** @description Only alumni with no contact-info email on file. */
                missing_email?: boolean;
                /** @description Only alumni with no current employer on file. */
                missing_employer?: boolean;
                /** @description Only alumni with no phone number on file. */
                missing_phone?: boolean;
                /** @description Only alumni with no LinkedIn URL on file (#775). A blank or whitespace-only value counts as missing. */
                missing_linkedin?: boolean;
                /** @description Only alumni with no headshot stored (#775). A headshot is an object in the private 'headshots' bucket keyed by the alumnus's net ID, so this is answered from ONE cached bucket listing (up to 5 minutes stale), never a per-row storage check. NOTE: alumni with NO net ID are INCLUDED - there is no key to store a photo under, so they cannot have one. Staged survey photos awaiting review do not count as a headshot. */
                missing_photo?: boolean;
                /** @description Only alumni flagged as duplicate candidates. */
                duplicate?: boolean;
                include_archived?: boolean;
                /** @description Which records to return (#218): 'alumni' (default) — only graduates (is_alumni=true); 'friend' — only friends of the program (is_alumni=false); 'all' — both. Defaults to 'alumni' so the Alumni page is unchanged. */
                kind?: "alumni" | "friend" | "all";
                /** @description Natural-language location search (#358): a place phrase such as 'near Los Angeles, CA', 'within 50 miles of Provo', or a region alias like 'Bay Area'. Resolved to a set of nearby cities via the geocoding module; results are restricted to alumni located there. An unresolvable phrase falls back to the normal (non-location) search and the response's 'location.resolved' is false. */
                near?: string | null;
                /** @description Optional radius override (miles) for the 'near' location search. When provided it overrides the radius inferred from the phrase. */
                radius?: number | null;
                /** @description Sort order: relevance | name | grad_desc | grad_asc | industry | city | state | employer | gender | updated. Omitted means relevance when a free-text 'q' is given (best match first) and name otherwise. */
                sort?: ("relevance" | "name" | "grad_desc" | "grad_asc" | "industry" | "city" | "state" | "employer" | "gender" | "updated") | null;
                /** @description Only alumni who left a comment: 'survey_comment' (an approved survey response with a comment) or 'any_note' (any note on the profile, including staff notes). 'survey_comment' is ignored for a caller who can't edit alumni. */
                comment_filter?: ("survey_comment" | "any_note") | null;
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_alumni_alumni_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlumniCreateFull"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniWriteResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    alumni_filter_options_alumni_filter_options_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FilterOptions"];
                };
            };
        };
    };
    get_headshot_alumni__alumni_id__headshot_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    upload_headshot_alumni__alumni_id__headshot_put: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_upload_headshot_alumni__alumni_id__headshot_put"];
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_headshot_alumni__alumni_id__headshot_delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_headshot_upload_url_alumni__alumni_id__headshot_upload_url_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    confirm_headshot_upload_alumni__alumni_id__headshot_confirm_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_headshot_urls_alumni_headshots_urls_get: {
        parameters: {
            query: {
                alumni_ids: number[];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HeadshotUrls"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_headshot_image_alumni__alumni_id__headshot_image_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The headshot image bytes. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/jpeg": unknown;
                    "image/png": unknown;
                    "image/webp": unknown;
                };
            };
            /** @description No such (readable) alumnus, or no headshot on file. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_bulk_headshot_upload_urls_alumni_headshots_bulk_upload_urls_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HeadshotBulkUploadRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HeadshotBulkUploadUrls"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    confirm_bulk_headshot_upload_alumni_headshots_bulk_confirm_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HeadshotBulkConfirmRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HeadshotBulkResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    alumni_import_template_alumni_import_template_get: {
        parameters: {
            query?: {
                kind?: "alumni" | "friend";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    preview_import_alumni_alumni_import_preview_post: {
        parameters: {
            query?: {
                kind?: "alumni" | "friend";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_preview_import_alumni_alumni_import_preview_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniImportPreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    import_alumni_alumni_import_post: {
        parameters: {
            query?: {
                kind?: "alumni" | "friend";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_import_alumni_alumni_import_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniImportResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    preview_update_import_alumni_alumni_import_update_preview_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_preview_update_import_alumni_alumni_import_update_preview_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniUpdatePreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_import_alumni_alumni_import_update_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_update_import_alumni_alumni_import_update_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniUpdateResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    export_cohort_update_template_alumni_import_update_export_get: {
        parameters: {
            query?: {
                grad_year?: number | null;
                class_year?: number | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    alumni_export_columns_alumni_export_columns_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExportColumnCatalog"];
                };
            };
        };
    };
    export_alumni_alumni_export_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlumniExportRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_alumni_alumni__alumni_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    archive_alumni_alumni__alumni_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_alumni_alumni__alumni_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlumniUpdateFull"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniWriteResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_alumni_profile_alumni__alumni_id__profile_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    export_alumni_profile_alumni__alumni_id__export_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_interaction_alumni__alumni_id__interactions_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InteractionCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InteractionRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_interaction_alumni__alumni_id__interactions__interaction_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                interaction_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_interaction_alumni__alumni_id__interactions__interaction_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                interaction_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InteractionUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InteractionRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_custom_engagements_alumni__alumni_id__custom_engagements_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CustomEngagementRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_custom_engagement_alumni__alumni_id__custom_engagements_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CustomEngagementCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CustomEngagementRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_custom_engagement_alumni__alumni_id__custom_engagements__custom_engagement_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                custom_engagement_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_task_alumni__alumni_id__tasks_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TaskCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TaskRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_task_completion_alumni__alumni_id__tasks__task_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                task_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TaskCompleteUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TaskRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_employment_alumni__alumni_id__employment_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EmploymentHistoryCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EmploymentHistoryRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_employment_alumni__alumni_id__employment__employment_history_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                employment_history_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_employment_alumni__alumni_id__employment__employment_history_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                employment_history_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EmploymentHistoryUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EmploymentHistoryRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_education_alumni__alumni_id__education_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["app__schemas__profile__EducationCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EducationRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_education_alumni__alumni_id__education__education_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                education_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_education_alumni__alumni_id__education__education_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                education_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EducationUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EducationRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_leadership_alumni__alumni_id__leadership_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["app__schemas__profile__LeadershipCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LeadershipRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_leadership_alumni__alumni_id__leadership__finance_society_leadership_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                finance_society_leadership_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_leadership_alumni__alumni_id__leadership__finance_society_leadership_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                finance_society_leadership_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LeadershipUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LeadershipRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_tag_alumni__alumni_id__tags_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TagCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": string[];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_tag_alumni__alumni_id__tags__tag__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                tag: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": string[];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_status_label_alumni__alumni_id__status_labels_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StatusLabelCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": string[];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_status_label_alumni__alumni_id__status_labels__label__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
                label: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": string[];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_event_attendance_alumni__alumni_id__events_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EventAttendanceCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventAttendedRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    preview_create_alumni_alumni_preview_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlumniCreateFull"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniHygienePreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    preview_update_alumni_alumni__alumni_id__preview_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlumniUpdateFull"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniHygienePreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    confirm_alumni_current_alumni__alumni_id__confirm_current_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniWriteResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    restore_alumni_alumni__alumni_id__restore_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_alumni_history_alumni__alumni_id__history_get: {
        parameters: {
            query?: {
                /** @description Saves per page. */
                limit?: number;
                /** @description Opaque cursor: the previous page's ``next_before``. */
                before?: string | null;
            };
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlumniHistoryPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    summary_dashboard_summary_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DashboardSummary"];
                };
            };
        };
    };
    other_industries_dashboard_other_industries_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OtherSecondaryIndustries"];
                };
            };
        };
    };
    birthdays_dashboard_birthdays_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BirthdayRow"][];
                };
            };
        };
    };
    event_participation_dashboard_event_participation_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventParticipationRow"][];
                };
            };
        };
    };
    activity_feed_dashboard_activity_get: {
        parameters: {
            query?: {
                /** @description Case-insensitive substring matched against the alumnus's first / last / preferred name OR the interaction type. */
                q?: string | null;
                /** @description Interaction type (case-insensitive exact). */
                type?: string | null;
                /** @description Only interactions on/after this date (inclusive). */
                date_from?: string | null;
                /** @description Only interactions on/before this date (inclusive). */
                date_to?: string | null;
                /** @description Sort order: recent (newest first) | oldest. */
                sort?: string;
                /** @description When true, restrict to interactions logged by the current authenticated user (the actor / 'interacted by me'). */
                mine?: boolean;
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActivityFeed"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    data_quality_dashboard_data_quality_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DataQuality"];
                };
            };
        };
    };
    contacted_this_month_list_dashboard_contacted_this_month_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InteractionActivity"][];
                };
            };
        };
    };
    upcoming_follow_ups_list_dashboard_follow_ups_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FollowUpRow"][];
                };
            };
        };
    };
    list_users_admin_users_get: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_user_admin_users_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateUserRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateUserResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_logins_admin_logins_get: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginEventPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    purge_logins_admin_logins_delete: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginPurgeResult"];
                };
            };
        };
    };
    list_login_failures_admin_login_failures_get: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginFailurePage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_login_attack_sources_admin_login_attack_sources_get: {
        parameters: {
            query?: {
                hours?: number | null;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginAttackSourcePage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_active_sessions_admin_sessions_get: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ActiveSessionPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    revoke_active_session_admin_sessions__session_id__delete: {
        parameters: {
            query?: {
                confirm_self?: boolean;
            };
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionRevokeResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    revoke_user_sessions_admin_users__user_id__sessions_delete: {
        parameters: {
            query?: {
                confirm_self?: boolean;
            };
            header?: never;
            path: {
                user_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionRevokeResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_login_ip_blocks_admin_login_ip_blocks_get: {
        parameters: {
            query?: {
                active_only?: boolean;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginIpBlockPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    lift_login_ip_block_admin_login_ip_blocks__block_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                block_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginIpBlockLifted"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_login_campaign_admin_login_campaigns__ip_address__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ip_address: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginCampaignDeleted"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    send_test_alert_admin_alerts_test_post: {
        parameters: {
            query?: {
                purpose?: "operational" | "security";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlertTestResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_alert_templates_admin_alert_templates_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlertTemplateList"];
                };
            };
        };
    };
    update_alert_template_admin_alert_templates__template_key__put: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                template_key: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlertTemplateUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlertTemplateRow"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reset_alert_template_admin_alert_templates__template_key__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                template_key: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlertTemplateRow"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_alert_delivery_admin_alert_delivery_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlertDeliveryState"];
                };
            };
        };
    };
    set_alert_delivery_admin_alert_delivery_put: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AlertDeliveryUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlertDeliveryState"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_opportunity_link_digest_admin_opportunity_link_digest_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkDigestState"];
                };
            };
        };
    };
    set_opportunity_link_digest_admin_opportunity_link_digest_put: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OpportunityLinkDigestUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkDigestState"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_engineer_actions_admin_engineer_actions_get: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EngineerActionPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_user_admin_users__user_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteUserResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    set_user_active_admin_users__user_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UserActiveUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    assign_role_admin_users__user_id__roles_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RoleAssign"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_role_admin_users__user_id__roles__role_name__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: number;
                role_name: components["schemas"]["RoleName"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reset_password_admin_users__user_id__reset_password_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ResetPasswordResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_user_name_admin_users__user_id__name_patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateUserNameRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_permissions_engineer_permissions_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PermissionMatrix"];
                };
            };
        };
    };
    toggle_permission_engineer_permissions_patch: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PermissionToggleRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PermissionMatrix"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    log_preview_engineer_preview_log_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PreviewLogRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PreviewLogResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_role_capabilities_admin_role_capabilities_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PermissionMatrix"];
                };
            };
        };
    };
    list_events_events_get: {
        parameters: {
            query?: {
                /** @description Substring match on event name or location (case-insensitive). */
                q?: string | null;
                /** @description Event type (case-insensitive exact match). */
                event_type?: string | null;
                /** @description Only events on or after this date (inclusive). */
                date_from?: string | null;
                /** @description Only events on or before this date (inclusive). */
                date_to?: string | null;
                /** @description Sort order: date | upcoming | type. */
                sort?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    }[];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_event_events_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EventCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    event_options_events_options_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    events_import_template_events_import_template_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    attendee_match_template_events_attendees_match_template_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    attendee_sheet_template_events_attendees_sheet_template_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    preview_import_events_events_import_preview_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_preview_import_events_events_import_preview_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventImportPreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    import_events_commit_events_import_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_import_events_commit_events_import_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventImportResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_event_events__event_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_event_events__event_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_event_events__event_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EventUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_event_attendees_events__event_id__attendees_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AttendeeRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_event_attendee_events__event_id__attendees_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AttendeeCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    export_event_attendees_events__event_id__attendees_export_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_event_attendee_events__event_id__attendees__alumni_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    preview_attendee_match_events__event_id__attendees_match_preview_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_preview_attendee_match_events__event_id__attendees_match_preview_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AttendeeMatchPreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    approve_attendee_matches_events__event_id__attendees_match_approve_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AttendeeApprovalRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AttendeeApplyResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_attendee_friends_events__event_id__attendees_match_friends_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_create_attendee_friends_events__event_id__attendees_match_friends_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AttendeeFriendResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    preview_attendee_sheet_events__event_id__attendees_sheet_preview_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_preview_attendee_sheet_events__event_id__attendees_sheet_preview_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SheetPreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    commit_attendee_sheet_events__event_id__attendees_sheet_commit_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                event_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SheetCommitRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SheetCommitResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    conference_alumni_template_conference_import_alumni_template_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    preview_conference_alumni_conference_import_alumni_preview_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_preview_conference_alumni_conference_import_alumni_preview_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConferenceAlumniPreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    commit_conference_alumni_conference_import_alumni_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_commit_conference_alumni_conference_import_alumni_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConferenceAlumniResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    conference_friends_template_conference_import_friends_template_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    preview_conference_friends_conference_import_friends_preview_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_preview_conference_friends_conference_import_friends_preview_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConferenceFriendPreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    commit_conference_friends_conference_import_friends_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_commit_conference_friends_conference_import_friends_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConferenceFriendResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    nettreks_summary_nettreks_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NetTrekSummary"];
                };
            };
        };
    };
    nettreks_report_nettreks__area___kind__get: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
                sort?: components["schemas"]["ReportSortColumn"] | null;
                dir?: components["schemas"]["ReportSortDir"];
                f_first_name?: string | null;
                f_middle_name?: string | null;
                f_last_name?: string | null;
                f_company?: string | null;
                f_job_title?: string | null;
                f_industry?: string | null;
                f_secondary_industry?: string | null;
                f_company_city?: string | null;
                f_company_state?: string | null;
                f_permanent_email?: string | null;
                f_work_email?: string | null;
                f_phone?: string | null;
                f_linkedin_url?: string | null;
                f_gender?: string | null;
                f_graduation_year?: number | null;
            };
            header?: never;
            path: {
                area: components["schemas"]["NetTrekAreaKey"];
                kind: components["schemas"]["NetTrekReportKind"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NetTrekReportPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    nettreks_report_export_nettreks__area___kind__export_get: {
        parameters: {
            query?: {
                sort?: components["schemas"]["ReportSortColumn"] | null;
                dir?: components["schemas"]["ReportSortDir"];
                f_first_name?: string | null;
                f_middle_name?: string | null;
                f_last_name?: string | null;
                f_company?: string | null;
                f_job_title?: string | null;
                f_industry?: string | null;
                f_secondary_industry?: string | null;
                f_company_city?: string | null;
                f_company_state?: string | null;
                f_permanent_email?: string | null;
                f_work_email?: string | null;
                f_phone?: string | null;
                f_linkedin_url?: string | null;
                f_gender?: string | null;
                f_graduation_year?: number | null;
            };
            header?: never;
            path: {
                area: components["schemas"]["NetTrekAreaKey"];
                kind: components["schemas"]["NetTrekReportKind"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    outreach_summary_outreach__group__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                group: components["schemas"]["OutreachGroupKey"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutreachGroupSummary"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    outreach_list_outreach__group___key__get: {
        parameters: {
            query?: {
                industry?: string | null;
                limit?: number;
                offset?: number;
                sort?: components["schemas"]["ReportSortColumn"] | null;
                dir?: components["schemas"]["ReportSortDir"];
                f_first_name?: string | null;
                f_middle_name?: string | null;
                f_last_name?: string | null;
                f_company?: string | null;
                f_job_title?: string | null;
                f_industry?: string | null;
                f_secondary_industry?: string | null;
                f_company_city?: string | null;
                f_company_state?: string | null;
                f_permanent_email?: string | null;
                f_work_email?: string | null;
                f_phone?: string | null;
                f_linkedin_url?: string | null;
                f_gender?: string | null;
                f_graduation_year?: number | null;
            };
            header?: never;
            path: {
                group: components["schemas"]["OutreachGroupKey"];
                key: components["schemas"]["OutreachListKey"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutreachListPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    outreach_list_export_outreach__group___key__export_get: {
        parameters: {
            query?: {
                industry?: string | null;
                sort?: components["schemas"]["ReportSortColumn"] | null;
                dir?: components["schemas"]["ReportSortDir"];
                f_first_name?: string | null;
                f_middle_name?: string | null;
                f_last_name?: string | null;
                f_company?: string | null;
                f_job_title?: string | null;
                f_industry?: string | null;
                f_secondary_industry?: string | null;
                f_company_city?: string | null;
                f_company_state?: string | null;
                f_permanent_email?: string | null;
                f_work_email?: string | null;
                f_phone?: string | null;
                f_linkedin_url?: string | null;
                f_gender?: string | null;
                f_graduation_year?: number | null;
            };
            header?: never;
            path: {
                group: components["schemas"]["OutreachGroupKey"];
                key: components["schemas"]["OutreachListKey"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_donors_donations_donors_get: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    donations_summary_donations_summary_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    list_alumni_donations_donations_alumni__alumni_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_donation_donations_alumni__alumni_id__post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DonationCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_donation_donations__donation_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                donation_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_donation_donations__donation_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                donation_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DonationUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    donations_import_template_donations_import_template_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    preview_import_donations_donations_import_preview_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_preview_import_donations_donations_import_preview_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DonationImportPreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    import_donations_commit_donations_import_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_import_donations_commit_donations_import_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DonationImportResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_audit_audit_get: {
        parameters: {
            query?: {
                /** @description Exact action type, e.g. 'update'. */
                action_type?: string | null;
                /** @description Exact entity type, e.g. 'alumni'. */
                entity_type?: string | null;
                /** @description Acting user's email (case-insensitive substring; min 3 chars to prevent single-character enumeration of the directory). */
                user?: string | null;
                /** @description Only events on/after this date (inclusive). */
                date_from?: string | null;
                /** @description Only events on/before this date (inclusive). */
                date_to?: string | null;
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    audit_options_audit_options_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    summary_geography_summary_get: {
        parameters: {
            query?: {
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GeoSummary"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    states_geography_states_get: {
        parameters: {
            query?: {
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateCount"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    counties_geography_counties_get: {
        parameters: {
            query?: {
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CountyCount"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    countries_geography_countries_get: {
        parameters: {
            query?: {
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CountryCount"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    country_detail_geography_countries__country__get: {
        parameters: {
            query?: {
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path: {
                country: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CountryDetail"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    country_alumni_geography_countries__country__alumni_get: {
        parameters: {
            query?: {
                sort?: string;
                limit?: number;
                offset?: number;
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path: {
                country: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GeoAlumniPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    breakdown_geography_breakdown_get: {
        parameters: {
            query: {
                dimension: string;
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Breakdown"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    state_detail_geography_states__state__get: {
        parameters: {
            query?: {
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path: {
                state: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateDetail"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    state_alumni_geography_states__state__alumni_get: {
        parameters: {
            query?: {
                sort?: string;
                limit?: number;
                offset?: number;
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path: {
                state: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GeoAlumniPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    radius_alumni_geography_radius_get: {
        parameters: {
            query: {
                lat: number;
                lng: number;
                miles: number;
                limit?: number;
                offset?: number;
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RadiusPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    city_detail_geography_cities_get: {
        parameters: {
            query: {
                state: string;
                city: string;
                employer?: string | null;
                industry?: string | null;
                year?: number | null;
                region?: string | null;
                tag?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CityDetail"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_notes_notes_get: {
        parameters: {
            query: {
                /** @description Which level the notes are attached to. */
                entity_type: components["schemas"]["NoteEntityType"];
                /** @description Id of the alumni / interaction / event. */
                entity_id: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NoteRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_note_notes_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NoteCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NoteRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_note_notes__note_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                note_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_note_notes__note_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                note_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NoteUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NoteRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_opportunity_links_opportunity_links_get: {
        parameters: {
            query?: {
                /** @description Moderation state. Omit for approved links only. 'pending' / 'rejected' require the surveys.manage capability. */
                status?: ("pending" | "approved" | "rejected") | null;
                /** @description Internship / full-time / both. */
                role_type?: ("internship" | "full_time" | "both") | null;
                /** @description Substring match on the company the link is listed under — the typed name, or the alum's employer for 'my company' entries. */
                company?: string | null;
                /** @description Free-text search over company, details, location and url. */
                q?: string | null;
                /** @description DATE RECEIVED, inclusive lower bound: only links submitted on or after this date. Matches submitted_at, NOT application_deadline. */
                submitted_from?: string | null;
                /** @description DATE RECEIVED, inclusive upper bound: only links submitted on or before this date. The whole day counts — a link that arrived at 23:59 UTC on this date is included. */
                submitted_to?: string | null;
                /** @description BYU semester SUBMITTED in, repeatable: ?semester=Fall-2026&semester=Winter-2027. Winter = Jan-Apr, Spring = May-Jun, Summer = Jul-Aug, Fall = Sep-Dec, on America/Denver time. Exact form Term-YYYY; at most 12. Omit for no semester restriction. ANDed with the submitted_from/submitted_to range. */
                semester?: string[] | null;
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_opportunity_link_opportunity_links_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OpportunityLinkCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    export_opportunity_links_opportunity_links_export_get: {
        parameters: {
            query?: {
                /** @description Moderation state. Omit for approved links only. 'pending' / 'rejected' require the surveys.manage capability. */
                status?: ("pending" | "approved" | "rejected") | null;
                /** @description Internship / full-time / both. */
                role_type?: ("internship" | "full_time" | "both") | null;
                /** @description Substring match on the company the link is listed under — the typed name, or the alum's employer for 'my company' entries. */
                company?: string | null;
                /** @description Free-text search over company, details, location and url. */
                q?: string | null;
                /** @description DATE RECEIVED, inclusive lower bound: only links submitted on or after this date. Matches submitted_at, NOT application_deadline. */
                submitted_from?: string | null;
                /** @description DATE RECEIVED, inclusive upper bound: only links submitted on or before this date. The whole day counts — a link that arrived at 23:59 UTC on this date is included. */
                submitted_to?: string | null;
                /** @description BYU semester SUBMITTED in, repeatable: ?semester=Fall-2026&semester=Winter-2027. Winter = Jan-Apr, Spring = May-Jun, Summer = Jul-Aug, Fall = Sep-Dec, on America/Denver time. Exact form Term-YYYY; at most 12. Omit for no semester restriction. ANDed with the submitted_from/submitted_to range. */
                semester?: string[] | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_opportunity_link_semesters_opportunity_links_semesters_get: {
        parameters: {
            query?: {
                /** @description Moderation state. Omit for approved links only. 'pending' / 'rejected' require the surveys.manage capability. */
                status?: ("pending" | "approved" | "rejected") | null;
                /** @description Internship / full-time / both. */
                role_type?: ("internship" | "full_time" | "both") | null;
                /** @description Substring match on the company the link is listed under — the typed name, or the alum's employer for 'my company' entries. */
                company?: string | null;
                /** @description Free-text search over company, details, location and url. */
                q?: string | null;
                /** @description DATE RECEIVED, inclusive lower bound: only links submitted on or after this date. Matches submitted_at, NOT application_deadline. */
                submitted_from?: string | null;
                /** @description DATE RECEIVED, inclusive upper bound: only links submitted on or before this date. The whole day counts — a link that arrived at 23:59 UTC on this date is included. */
                submitted_to?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkSemesters"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_opportunity_link_opportunity_links__link_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                link_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_opportunity_link_opportunity_links__link_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                link_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_opportunity_link_opportunity_links__link_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                link_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OpportunityLinkUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    bulk_delete_opportunity_links_opportunity_links_bulk_delete_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OpportunityLinkBulkDeleteRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkBulkDeleteResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    approve_opportunity_link_opportunity_links__link_id__approve_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                link_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reject_opportunity_link_opportunity_links__link_id__reject_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                link_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_tasks_tasks_get: {
        parameters: {
            query?: {
                /** @description Filter by completion state: false (default) = open tasks only, true = completed only, omitted via ?completed= is treated as false. Pass all=true to include both. */
                completed?: boolean | null;
                /** @description Include tasks of every completion state. */
                all?: boolean;
                /** @description Sort order: due (default, soonest due first, open before completed) | due_desc | alumni (owning alumnus A–Z) | created (newest task first) | status (open before completed). Unknown values fall back to 'due'. */
                sort?: string;
                /** @description Only tasks with a due date before today that are not completed. */
                overdue?: boolean;
                /** @description Filter by assignee: a user id, or the literal 'unassigned' for tasks with no assignee. */
                assignee?: string | null;
                /** @description Case-insensitive search over task title and alumnus name. */
                q?: string | null;
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminTaskPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_state_regions_vocabulary_state_regions_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateRegionMap"];
                };
            };
        };
    };
    get_vocabulary_vocabulary__category__get: {
        parameters: {
            query?: {
                /** @description 'all' (default) returns every active term. 'primary' additionally hides the industries that may only be used as a SECONDARY industry (Law, Corporate Banking, Sales and Trading, Credit Risk, FP&A) — pass it when rendering the PRIMARY industry dropdown. No effect on other categories. */
                scope?: "all" | "primary";
            };
            header?: never;
            path: {
                category: components["schemas"]["VocabularyCategory"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_vocabulary_admin_admin_vocabulary__category__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                category: components["schemas"]["VocabularyCategory"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyTermRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_vocabulary_term_admin_vocabulary_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VocabularyTermCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyTermRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    deactivate_vocabulary_term_admin_vocabulary__term_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                term_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyTermRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_vocabulary_term_admin_vocabulary__term_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                term_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VocabularyTermUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyTermRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_vocabulary_term_admin_vocabulary__term_id__permanent_delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                term_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_support_contacts_support_contacts_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SupportContactRead"][];
                };
            };
        };
    };
    list_support_contacts_admin_admin_support_contacts_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SupportContactRead"][];
                };
            };
        };
    };
    create_support_contact_admin_support_contacts_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SupportContactCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SupportContactRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_support_contact_admin_support_contacts__contact_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                contact_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SupportContactRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_support_contact_admin_support_contacts__contact_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                contact_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SupportContactUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SupportContactRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_contact_survey_contact_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveySupportContact"] | null;
                };
            };
        };
    };
    survey_respond_info_survey_respond__token__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                token: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyRespondInfo"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_submit_survey_respond__token__post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                token: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SurveySubmitRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveySubmitResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_submit_opportunity_links_survey_respond__token__links_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                token: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OpportunityLinkSubmitRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpportunityLinkSubmitResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_submit_photo_survey_respond__token__photo_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                token: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_survey_submit_photo_survey_respond__token__photo_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_pending_responses_survey_campaigns__grad_year__responses_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyResponseItem"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_pending_responses_without_year_survey_no_year_responses_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyResponseItem"][];
                };
            };
        };
    };
    survey_apply_response_survey_responses__response_id__apply_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                response_id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["SurveyApplyRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyApplyResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_reject_response_survey_responses__response_id__reject_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                response_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_graduation_years_survey_graduation_years_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GraduationYearCount"][];
                };
            };
        };
    };
    survey_send_usage_survey_usage_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyUsage"];
                };
            };
        };
    };
    get_survey_send_config_survey_send_config_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveySendConfigItem"];
                };
            };
        };
    };
    update_survey_send_config_survey_send_config_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SurveySendConfigUpdateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveySendConfigItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_survey_message_survey_message_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyMessageRead"];
                };
            };
        };
    };
    update_survey_message_survey_message_put: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SurveyMessageUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyMessageRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reset_survey_message_survey_message_reset_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyMessageRead"];
                };
            };
        };
    };
    send_survey_campaign_survey_campaigns__grad_year__send_post: {
        parameters: {
            query?: {
                dry_run?: boolean;
                limit?: number | null;
            };
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveySendResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_recipient_breakdown_survey_campaigns__grad_year__recipients_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyRecipientBreakdown"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_survey_unreachable_survey_campaigns__grad_year__unreachable_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyUnreachableAlum"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_survey_bounced_survey_campaigns__grad_year__bounced_get: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyBouncedPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_survey_held_out_survey_campaigns__grad_year__held_out_get: {
        parameters: {
            query?: {
                reason?: ("suppressed" | "already_responded" | "unreachable") | null;
                limit?: number;
                offset?: number;
            };
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyHeldOutPage"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_survey_schedules_survey_schedules_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyScheduleItem"][];
                };
            };
        };
    };
    create_survey_schedule_survey_schedules_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SurveyScheduleCreateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyScheduleItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    preview_survey_new_cycle_survey_schedules__grad_year__new_cycle_preview_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyNewCyclePreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_survey_new_cycle_survey_schedules__grad_year__new_cycle_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SurveyNewCycleRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyScheduleItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_survey_schedules_bulk_survey_schedules_bulk_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SurveyScheduleBulkRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyScheduleItem"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_survey_non_responders_survey_schedules__grad_year__non_responders_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyNonResponder"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    export_survey_no_reply_all_survey_schedules_no_reply_export_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    export_survey_no_reply_survey_schedules__grad_year__no_reply_export_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    export_survey_replied_all_survey_schedules_replied_export_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    export_survey_replied_survey_schedules__grad_year__replied_export_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    export_survey_needs_follow_up_all_survey_schedules_needs_follow_up_export_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    export_survey_needs_follow_up_survey_schedules__grad_year__needs_follow_up_export_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_survey_responders_survey_schedules__grad_year__responders_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyResponders"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    pause_survey_schedule_survey_schedules__grad_year__pause_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyScheduleItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    resume_survey_schedule_survey_schedules__grad_year__resume_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyScheduleItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    pause_all_survey_schedules_survey_schedules_pause_all_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveySchedulePauseAllResult"];
                };
            };
        };
    };
    cancel_survey_schedule_survey_schedules__grad_year__cancel_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyScheduleItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_survey_schedule_survey_schedules__grad_year__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                grad_year: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyScheduleDeleteResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    cancel_all_survey_schedules_survey_schedules_cancel_all_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyScheduleCancelAllResult"];
                };
            };
        };
    };
    survey_alumnus_state_survey_alumni__alumni_id__state_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyAlumniState"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_reset_alumnus_survey_alumni__alumni_id__reset_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyResetResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_one_off_preview_survey_alumni__alumni_id__one_off_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyOneOffPreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_one_off_send_survey_alumni__alumni_id__one_off_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                alumni_id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["SurveyOneOffSendRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyOneOffResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    survey_cron_run_survey_cron_run_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyScheduleRunSummary"];
                };
            };
        };
    };
    new_people_survey_info_survey_new__key__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                key: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPeopleSurveyInfo"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    new_people_survey_submit_survey_new__key__post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                key: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewPersonSubmitRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPersonSubmitResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_new_people_link_survey_new_people_link_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPeopleLinkRead"];
                };
            };
        };
    };
    update_new_people_link_survey_new_people_link_put: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewPeopleLinkUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPeopleLinkRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reissue_new_people_link_survey_new_people_link_reissue_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPeopleLinkRead"];
                };
            };
        };
    };
    count_new_people_submissions_survey_new_people_submissions_count_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPeoplePendingCount"];
                };
            };
        };
    };
    list_new_people_submissions_survey_new_people_submissions_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPersonSubmissionItem"][];
                };
            };
        };
    };
    bulk_reject_new_people_submissions_survey_new_people_submissions_reject_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewPeopleBulkRejectRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPeopleBulkRejectResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    preview_new_people_merge_survey_new_people_submissions__submission_id__preview_get: {
        parameters: {
            query: {
                alumni_id: number;
            };
            header?: never;
            path: {
                submission_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPersonMergePreview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    approve_new_people_submission_survey_new_people_submissions__submission_id__approve_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                submission_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewPersonApproveRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPersonApproveResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reject_new_people_submission_survey_new_people_submissions__submission_id__reject_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                submission_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    invite_new_people_survey_new_people_invite_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewPeopleInviteRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewPeopleInviteResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_campaign_history_survey_campaign_history_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyCampaignHistoryItem"][];
                };
            };
        };
    };
    update_campaign_label_survey_campaign_history__campaign_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                campaign_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SurveyCampaignLabelUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyCampaignHistoryItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_campaign_groups_survey_campaign_groups_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyCampaignGroupItem"][];
                };
            };
        };
    };
    create_campaign_group_survey_campaign_groups_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SurveyCampaignGroupNameRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyCampaignGroupItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_campaign_group_progress_survey_campaign_groups_progress_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyCampaignGroupProgress"][];
                };
            };
        };
    };
    list_campaign_round_progress_survey_campaign_rounds_progress_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyCampaignRoundProgress"][];
                };
            };
        };
    };
    delete_campaign_group_survey_campaign_groups__group_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                group_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    rename_campaign_group_survey_campaign_groups__group_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                group_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SurveyCampaignGroupNameRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyCampaignGroupItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    add_campaign_to_group_survey_campaign_groups__group_id__campaigns_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                group_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SurveyCampaignGroupAddRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyCampaignGroupItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    remove_campaign_from_group_survey_campaign_groups__group_id__campaigns__campaign_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                group_id: number;
                campaign_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SurveyCampaignGroupItem"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    root__get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: string;
                    };
                };
            };
        };
    };
}
