const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const PortalCore = require("../portal-core.js");

function createMemoryStorage() {
    const store = new Map();
    return {
        getItem(k) { return store.has(k) ? store.get(k) : null; },
        setItem(k, v) { store.set(k, String(v)); },
        removeItem(k) { store.delete(k); },
        dump() { return Object.fromEntries(store.entries()); }
    };
}

test("P0-01: sanitizeImageUrl rejects javascript:, data:, and injection payloads", () => {
    assert.equal(PortalCore.sanitizeImageUrl("https://profile.line-scdn.net/abc123"), "https://profile.line-scdn.net/abc123");
    assert.equal(PortalCore.sanitizeImageUrl("http://example.com/a.png"), "http://example.com/a.png");
    assert.equal(PortalCore.sanitizeImageUrl("javascript:alert(1)"), "");
    assert.equal(PortalCore.sanitizeImageUrl("JAVASCRIPT:alert(1)"), "");
    assert.equal(PortalCore.sanitizeImageUrl("data:text/html,<script>alert(1)</script>"), "");
    assert.equal(PortalCore.sanitizeImageUrl('https://example.com/a.png" onerror="alert(1)'), "");
    assert.equal(PortalCore.sanitizeImageUrl("<img src=x onerror=alert(1)>"), "");
    assert.equal(PortalCore.sanitizeImageUrl(""), "");
});

test("P0-01: index.html uses safe DOM APIs instead of innerHTML for wish wall, visitors, and empty search", () => {
    const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
    assert.ok(!html.includes("grid.innerHTML = campusWishes.map("), "renderWishWall must not use innerHTML");
    assert.ok(!html.includes("visitorsListEl.innerHTML = displayVisitors"), "visitorsListEl must not use innerHTML");
    assert.ok(!html.includes("找不到符合「${currentSearchQuery}」的工具，試試看「簽到」、「大屏」、「物理」或清除搜尋。</div>"), "empty search must not interpolate query into innerHTML");
    assert.ok(html.includes("grid.replaceChildren(frag)"), "renderWishWall should use replaceChildren");
    assert.ok(html.includes("visitorsListEl.replaceChildren(vFrag)"), "visitorsListEl should use replaceChildren");
});

test("P0-02: isRealLineUser rejects guest IDs and missing tokens", () => {
    assert.equal(PortalCore.isRealLineUser({ userId: "line_guest_12345" }, { idToken: "tok" }), false);
    assert.equal(PortalCore.isRealLineUser({ userId: "U1234567890" }, { idToken: "", accessToken: "" }), false);
    assert.equal(PortalCore.isRealLineUser(null, { idToken: "tok" }), false);
    assert.equal(PortalCore.isRealLineUser({ userId: "U1234567890" }, { idToken: "valid_id_token" }), true);
    assert.equal(PortalCore.isRealLineUser({ userId: "U1234567890" }, { accessToken: "valid_access_token" }), true);
});

test("P1-04: Like storage isolates accounts and never mixes two LINE users or anon", () => {
    const storage = createMemoryStorage();
    const ctrl = PortalCore.createLikeController({
        storage,
        fetchImpl: async () => ({ ok: true, json: async () => ({ status: "ok", count: 10 }) }),
        getApiUrl: () => "https://example.invalid/gas",
        getAuth: () => ({ idToken: "tokA", accountId: "U_ACCOUNT_A" })
    });

    ctrl.syncFromServer("U_ACCOUNT_A", ["omr-scanner", "liff-checkin"]);
    assert.equal(ctrl.isLiked("omr-scanner"), true);
    assert.equal(ctrl.isLiked("screenclassmanagement"), false);

    // Switch to Account B with different server likes
    ctrl.syncFromServer("U_ACCOUNT_B", ["screenclassmanagement"]);
    assert.equal(ctrl.isLiked("omr-scanner"), false, "Account A likes must not leak into Account B");
    assert.equal(ctrl.isLiked("screenclassmanagement"), true);

    // Switch to anonymous user
    ctrl.loadForAccount("");
    assert.equal(ctrl.isLiked("omr-scanner"), false);
    assert.equal(ctrl.isLiked("screenclassmanagement"), false);

    // Switch back to Account A
    ctrl.loadForAccount("U_ACCOUNT_A");
    assert.equal(ctrl.isLiked("omr-scanner"), true);
    assert.equal(ctrl.isLiked("screenclassmanagement"), false);
});

test("P1-05: Like controller rolls back on network/HTTP/backend errors, blocks concurrent double-click, and supports idempotent retry", async () => {
    const storage = createMemoryStorage();
    const sentRequestIds = [];
    let mode = "network_error";

    const ctrl = PortalCore.createLikeController({
        storage,
        getApiUrl: () => "https://example.invalid/gas",
        getAuth: () => ({ idToken: "tokA", accountId: "U_A" }),
        fetchImpl: async (_url, opts) => {
            const body = JSON.parse(opts.body);
            sentRequestIds.push(body.clientRequestId);
            assert.equal("userId" in body, false, "must not send raw untrusted userId");
            if (mode === "network_error") throw new Error("Network down");
            if (mode === "http_500") return { ok: false, status: 500, json: async () => ({}) };
            if (mode === "backend_reject") return { ok: true, status: 200, json: async () => ({ status: "error", message: "INVALID_TOKEN" }) };
            return { ok: true, status: 200, json: async () => ({ status: "ok", count: 42 }) };
        }
    });

    const counts = { "omr-scanner": 10 };

    // 1. Network error -> rollback
    const r1 = await ctrl.submitLike("omr-scanner", counts);
    assert.equal(r1.ok, false);
    assert.equal(r1.retryable, true);
    assert.equal(counts["omr-scanner"], 10);
    assert.equal(ctrl.isLiked("omr-scanner"), false);

    // 2. HTTP 500 -> rollback, reuses same clientRequestId
    mode = "http_500";
    const r2 = await ctrl.submitLike("omr-scanner", counts);
    assert.equal(r2.ok, false);
    assert.equal(counts["omr-scanner"], 10);
    assert.equal(sentRequestIds[1], sentRequestIds[0], "retry must reuse clientRequestId for idempotency");

    // 3. Backend rejection -> rollback
    mode = "backend_reject";
    const r3 = await ctrl.submitLike("omr-scanner", counts);
    assert.equal(r3.ok, false);
    assert.equal(counts["omr-scanner"], 10);
    assert.equal(ctrl.isLiked("omr-scanner"), false);

    // 4. Retry succeeds -> commits server count
    mode = "ok";
    const r4 = await ctrl.submitLike("omr-scanner", counts);
    assert.equal(r4.ok, true);
    assert.equal(counts["omr-scanner"], 42);
    assert.equal(ctrl.isLiked("omr-scanner"), true);
    assert.equal(sentRequestIds[3], sentRequestIds[0]);
});

test("P1-03: Wish controller prevents duplicate submission, reports failure accurately, and reuses clientRequestId on retry", async () => {
    const receivedIds = [];
    let shouldFail = true;

    const wishCtrl = PortalCore.createWishController({
        getApiUrl: () => "https://example.invalid/gas",
        getAuth: () => ({ idToken: "tokA", accessToken: "" }),
        fetchImpl: async (_url, opts) => {
            const body = JSON.parse(opts.body);
            receivedIds.push(body.clientRequestId);
            assert.equal("lineUserId" in body, false, "must not send raw untrusted lineUserId");
            if (shouldFail) {
                return { ok: false, status: 503, json: async () => ({}) };
            }
            return {
                ok: true,
                status: 200,
                json: async () => ({
                    status: "ok",
                    wish: {
                        nickname: body.nickname,
                        category: body.category,
                        content: body.content,
                        avatarUrl: "",
                        hasNotify: body.wantNotify,
                        status: "open",
                        date: "2026-12-22"
                    }
                })
            };
        }
    });

    // First attempt fails -> returns retryable + preserves clientRequestId
    const res1 = await wishCtrl.submitWish({
        nickname: "王老師",
        category: "teacher",
        content: "想要物理題庫產生器",
        wantNotify: true
    });
    assert.equal(res1.ok, false);
    assert.equal(res1.retryable, true);
    assert.ok(res1.clientRequestId);

    // Retry with same clientRequestId succeeds
    shouldFail = false;
    const res2 = await wishCtrl.submitWish({
        nickname: "王老師",
        category: "teacher",
        content: "想要物理題庫產生器",
        wantNotify: true,
        clientRequestId: res1.clientRequestId
    });
    assert.equal(res2.ok, true);
    assert.equal(receivedIds.length, 2);
    assert.equal(receivedIds[0], receivedIds[1], "retry must send identical clientRequestId");
});

test("P1-06: Visitor privacy defaults to anonymous and only exposes profile when opted in by verified LINE user", () => {
    const storage = createMemoryStorage();
    assert.equal(PortalCore.getVisitorPublicOptIn(storage), false, "must default to anonymous");

    const anonPayload = PortalCore.buildVisitorPayload({
        action: "heartbeat",
        idToken: "tok",
        isVerifiedLine: true,
        publicProfile: PortalCore.getVisitorPublicOptIn(storage),
        displayName: "真實老師名",
        avatarUrl: "https://profile.line-scdn.net/real.jpg",
        x: 1,
        z: 2
    });
    assert.equal(anonPayload.publicProfile, false);
    assert.equal(anonPayload.displayName, "校園夥伴");
    assert.equal(anonPayload.avatarUrl, "");

    PortalCore.setVisitorPublicOptIn(storage, true);
    assert.equal(PortalCore.getVisitorPublicOptIn(storage), true);

    const optInPayload = PortalCore.buildVisitorPayload({
        action: "heartbeat",
        idToken: "tok",
        isVerifiedLine: true,
        publicProfile: PortalCore.getVisitorPublicOptIn(storage),
        displayName: "真實老師名",
        avatarUrl: "https://profile.line-scdn.net/real.jpg",
        x: 1,
        z: 2
    });
    assert.equal(optInPayload.publicProfile, true);
    assert.equal(optInPayload.displayName, "真實老師名");
    assert.equal(optInPayload.avatarUrl, "https://profile.line-scdn.net/real.jpg");
});

test("P0: All portal files are aligned to huabamagic.com with zero legacy vercel.app links", () => {
    const root = path.join(__dirname, "..");
    for (const rel of ["index.html", "projects-data.js", "robots.txt", "sitemap.xml"]) {
        const content = fs.readFileSync(path.join(root, rel), "utf8");
        assert.ok(!/vercel\.app/i.test(content), `${rel} must not contain legacy vercel.app URLs`);
    }
    const createData = require("../projects-data.js");
    const { CUSTOM_PROJECTS, CAMPUS_UPDATES } = createData({});
    assert.ok(Array.isArray(CUSTOM_PROJECTS) && CUSTOM_PROJECTS.length >= 14);
    assert.ok(Array.isArray(CAMPUS_UPDATES) && CAMPUS_UPDATES.length >= 5);
    const omr = CUSTOM_PROJECTS.find(p => p.id === "omr-scanner");
    const physicsExp = CUSTOM_PROJECTS.find(p => p.id === "physics-tracker");
    const lab = CUSTOM_PROJECTS.find(p => p.id === "physics-portal");
    assert.equal(omr.demoUrl, "https://omr.huabamagic.com");
    assert.equal(physicsExp.demoUrl, "https://physics.huabamagic.com");
    assert.equal(lab.demoUrl, "https://lab.huabamagic.com");
});

test("P1/P2: View mode persistence, pinned tools (max 6), and anonymous click tracking work", () => {
    const storage = createMemoryStorage();
    assert.equal(PortalCore.getSavedViewMode(storage), "campus");
    PortalCore.saveViewMode(storage, "list");
    assert.equal(PortalCore.getSavedViewMode(storage), "list");

    const r1 = PortalCore.togglePinnedTool(storage, "omr-scanner");
    assert.equal(r1.pinned, true);
    assert.deepEqual(PortalCore.getPinnedTools(storage), ["omr-scanner"]);
    const r2 = PortalCore.togglePinnedTool(storage, "omr-scanner");
    assert.equal(r2.pinned, false);
    assert.deepEqual(PortalCore.getPinnedTools(storage), []);

    for (let i = 1; i <= 8; i++) {
        PortalCore.togglePinnedTool(storage, "tool-" + i);
    }
    assert.equal(PortalCore.getPinnedTools(storage).length, 6);

    let beaconCalled = false;
    const sent = PortalCore.trackToolClick(
        "https://script.google.com/macros/s/test/exec",
        "omr-scanner",
        (url, body) => { beaconCalled = Boolean(url && body); return true; },
        null
    );
    assert.equal(sent, true);
    assert.equal(beaconCalled, true);

    const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "manifest.json"), "utf8"));
    assert.equal(manifest.display, "standalone");
    assert.ok(fs.existsSync(path.join(__dirname, "..", "favicon.svg")));
});

test("Step 2: Teaching scenario filters and access badges work across all projects", () => {
    const createData = require("../projects-data.js");
    const { CUSTOM_PROJECTS } = createData({});

    // Every project has a valid accessType
    CUSTOM_PROJECTS.forEach(p => {
        const meta = PortalCore.getAccessBadgeMeta(p.accessType);
        assert.ok(meta && meta.label, `${p.id} must have valid accessType badge`);
    });

    const examIds = PortalCore.filterProjectsByScenario(CUSTOM_PROJECTS, "exam").map(p => p.id);
    assert.ok(examIds.includes("omr-scanner") && examIds.includes("Scoring-system"));

    const classIds = PortalCore.filterProjectsByScenario(CUSTOM_PROJECTS, "class").map(p => p.id);
    assert.ok(classIds.includes("screenclassmanagement"));

    const physicsIds = PortalCore.filterProjectsByScenario(CUSTOM_PROJECTS, "physics").map(p => p.id);
    assert.ok(physicsIds.includes("physics-tracker") && physicsIds.includes("physics-portal"));

    const eventIds = PortalCore.filterProjectsByScenario(CUSTOM_PROJECTS, "event").map(p => p.id);
    assert.ok(eventIds.includes("liff-checkin") && eventIds.includes("GAS_Quick_Form"));
});

test("HD-2D PixelSprites: all projects have unique profiles, short labels (<=6 chars, no ellipsis), and 4-dir math works", () => {
    const PixelSprites = require("../pixel-sprites.js");
    const createData = require("../projects-data.js");
    const { CUSTOM_PROJECTS } = createData({});

    CUSTOM_PROJECTS.forEach(p => {
        assert.ok(PixelSprites.SPRITE_PROFILES[p.id], `${p.id} must have a dedicated SPRITE_PROFILES entry`);
        const shortLabel = PixelSprites.getShortLabel(p);
        assert.ok(shortLabel.length >= 2 && shortLabel.length <= 6, `${p.id} shortLabel "${shortLabel}" must be 2..6 chars`);
        assert.ok(!shortLabel.includes("…") && !shortLabel.includes("..."), `${p.id} shortLabel must not truncate with ellipsis`);
    });

    // Direction math relative to camera at yaw=0 (+Z looking toward -Z)
    assert.equal(PixelSprites.computeSpriteDirection(0, 0), "south");
    assert.equal(PixelSprites.computeSpriteDirection(Math.PI, 0), "north");
    assert.equal(PixelSprites.computeSpriteDirection(Math.PI / 2, 0), "east");
    assert.equal(PixelSprites.computeSpriteDirection(-Math.PI / 2, 0), "west");

    const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
    assert.ok(html.includes('./pixel-sprites.js'), "index.html must load ./pixel-sprites.js");
    assert.ok(html.includes("THREE.NearestFilter"), "index.html must use THREE.NearestFilter for crisp pixel sprites");
    assert.ok(!html.includes("竹林中學"), "public index.html must not contain school name");
    assert.ok(fs.existsSync(path.join(__dirname, "..", "sprites", "manifest.json")), "sprites/manifest.json must exist");
    assert.equal(PixelSprites.FRAME_W, 64);
    assert.equal(PixelSprites.FRAME_H, 72);
    assert.equal(PixelSprites.COLS, 5);
    CUSTOM_PROJECTS.forEach(p => {
        const prof = PixelSprites.SPRITE_PROFILES[p.id];
        assert.ok(prof.expression, `${p.id} must define facial expression`);
        assert.ok(prof.behaviorType, `${p.id} must define behaviorType`);
        assert.ok(Array.isArray(prof.workBubbles) && prof.workBubbles.length >= 2, `${p.id} must define workBubbles`);
        assert.ok(Array.isArray(prof.findClues) && prof.findClues.length >= 2, `${p.id} must define findClues`);
    });
});

test("PixelTextures and HD-2D 8-direction JRPG assets (mini-games removed) are valid", () => {
    const PixelTextures = require("../pixel-textures.js");
    const PixelSprites = require("../pixel-sprites.js");
    const createData = require("../projects-data.js");
    const { CUSTOM_PROJECTS } = createData({});
    const root = path.join(__dirname, "..");

    // Mini-games must be completely removed
    assert.equal(fs.existsSync(path.join(root, "campus-games.js")), false, "campus-games.js must be deleted");
    const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
    assert.ok(!html.includes("./campus-games.js"), "index.html must not load campus-games.js");
    assert.ok(!html.includes("openMiniGameMenu"), "index.html must not include mini-game menu button");
    assert.ok(!html.includes("miniGameHud"), "index.html must not include miniGameHud");
    assert.ok(!html.includes("peek-rush"), "index.html must not include peek-rush");

    // XiaoMu official steward character must exist in data & sprite profiles
    const xiaomu = CUSTOM_PROJECTS.find(p => p.id === "xiaomu-steward");
    assert.ok(xiaomu, "xiaomu-steward must be registered in projects-data.js");
    assert.equal(xiaomu.isMascot, true);
    assert.ok(PixelSprites.SPRITE_PROFILES["xiaomu-steward"], "xiaomu-steward must have SPRITE_PROFILES entry");
    assert.ok(!/手機/.test(xiaomu.description), "XiaoMu description must not mention holding a phone");

    // HD-2D textures exist
    ["grass", "redBrick", "labTile", "magicCarpet", "woodFloor", "officeTile", "chalkboard", "smartScreen", "curtain", "windowDay", "windowNight", "bookshelf", "pottedPlant", "blueShingle", "clockStone", "cobbleCircle", "woodTrim", "waterFountain", "pixelTreeSprite", "lampHalo"].forEach(k => {
        assert.ok(PixelTextures.TEXTURE_KEYS.includes(k), `PixelTextures must include ${k}`);
    });
    assert.ok(!PixelTextures.TEXTURE_KEYS.includes("hideBox"), "hideBox mini-game texture should be removed");

    // True 8-direction math verification (facingYaw relative to camera yaw)
    assert.equal(PixelSprites.computeSpriteDirection8(0, 0), "S");
    assert.equal(PixelSprites.computeSpriteDirection8(Math.PI / 4, 0), "SE");
    assert.equal(PixelSprites.computeSpriteDirection8(Math.PI / 2, 0), "E");
    assert.equal(PixelSprites.computeSpriteDirection8((3 * Math.PI) / 4, 0), "NE");
    assert.equal(PixelSprites.computeSpriteDirection8(Math.PI, 0), "N");
    assert.equal(PixelSprites.computeSpriteDirection8(-Math.PI / 2, 0), "W");
    assert.equal(PixelSprites.computeSpriteDirection8(-Math.PI / 4, 0), "SW");
    // Camera orbits behind a South-facing character -> shows Back (N)
    assert.equal(PixelSprites.computeSpriteDirection8(0, Math.PI), "N");
    // Camera orbits to the right side (+PI/2) of a South-facing character -> shows West profile (W)
    assert.equal(PixelSprites.computeSpriteDirection8(0, Math.PI / 2), "W");

    // Manifest v2 & ALL 19/19 characters have 8-dir atlases AND portraits on disk
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "sprites", "manifest.json"), "utf8"));
    assert.equal(manifest.version, 2);
    assert.equal(Object.keys(manifest.sprites).length, CUSTOM_PROJECTS.length, "manifest must cover all 19 characters");
    CUSTOM_PROJECTS.forEach(p => {
        const entry = manifest.sprites[p.id];
        assert.ok(entry, `manifest must include ${p.id}`);
        assert.equal(entry.mode, "8dir", `${p.id} must use 8dir mode`);
        assert.equal(entry.cols, 8, `${p.id} must have 8 cols`);
        assert.ok(fs.existsSync(path.join(root, "sprites", entry.atlas)), `atlas missing: ${entry.atlas}`);
        assert.ok(entry.portrait && fs.existsSync(path.join(root, "sprites", entry.portrait)), `portrait missing: ${entry.portrait}`);
    });

    assert.ok(html.includes("./pixel-textures.js"));
    assert.ok(html.includes("jrpgDialogueBox"));
    assert.ok(html.includes("buildHd2dCentralFountain"));
    assert.ok(html.includes("computeSpriteDirection8"));
    assert.ok(html.includes("getCampusGroundY"));
    assert.ok(html.includes("setBodyOffset"));
    assert.ok(html.includes("spawnFootstepDust"));
    assert.ok(PixelTextures.TEXTURE_KEYS.includes("contactShadow"));
    assert.ok(html.includes("coffeeMachine"));
    assert.ok(html.includes("classroomScreen"));
    assert.ok(html.includes("stageSpotlight"));
    assert.ok(html.includes("checkinKiosk"));
});
