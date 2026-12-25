(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    if (root) {
        root.PortalCore = api;
    }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";

    const VISITOR_PRIVACY_STORAGE_KEY = "hwaba_visitor_public_optin";
    const PINNED_TOOLS_STORAGE_KEY = "hwaba_pinned_tools";
    const VIEW_MODE_STORAGE_KEY = "hwaba_view_mode";
    const MAX_PINNED_TOOLS = 6;

    const ACCESS_BADGE_META = {
        instant: { label: "✅ 免登入即用", badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-700" },
        sheet: { label: "📊 Google 試算表範本", badgeClass: "bg-sky-100 text-sky-900 border-sky-700" },
        line: { label: "💚 LINE Bot 開箱即用", badgeClass: "bg-green-100 text-green-900 border-green-700" }
    };

    const TEACHING_SCENARIOS = [
        { key: "exam", label: "📝 段考改卷" },
        { key: "class", label: "🏫 每日班務" },
        { key: "physics", label: "⚛️ 物理示範" },
        { key: "event", label: "📋 會議／活動" }
    ];

    function getAccessBadgeMeta(accessType) {
        return ACCESS_BADGE_META[accessType] || ACCESS_BADGE_META.instant;
    }

    function filterProjectsByScenario(projects, scenarioKey) {
        if (!Array.isArray(projects)) return [];
        const key = sanitizeText(scenarioKey, 32);
        if (!key) return projects.slice();
        return projects.filter(p => Array.isArray(p && p.scenarios) && p.scenarios.includes(key));
    }

    /**
     * 驗證圖片 URL 僅允許 http/https，防堵 javascript: / data: XSS 與非法屬性注入
     */
    function sanitizeImageUrl(rawUrl) {
        if (typeof rawUrl !== "string") return "";
        const trimmed = rawUrl.trim();
        if (!trimmed || trimmed.length > 2048) return "";
        if (/[\u0000-\u001F\u007F"'<>]/.test(trimmed)) return "";
        try {
            const parsed = new URL(trimmed);
            if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
                return "";
            }
            return parsed.href;
        } catch (e) {
            return "";
        }
    }

    /**
     * 清理一般顯示文字
     */
    function sanitizeText(val, maxLen) {
        const str = val == null ? "" : String(val).trim();
        if (typeof maxLen === "number" && maxLen > 0) {
            return str.slice(0, maxLen);
        }
        return str;
    }

    /**
     * 產生冪等請求 ID，供重試時去重避免重複建立資料
     */
    function createClientRequestId(prefix) {
        const p = sanitizeText(prefix || "req", 16) || "req";
        const rand = Math.random().toString(36).slice(2, 10);
        return `${p}_${Date.now()}_${rand}`;
    }

    /**
     * 判斷是否為「真實 LINE 登入用戶」（排除 line_guest_* 假訪客 ID，且必須持有憑證）
     */
    function isRealLineUser(profile, auth) {
        if (!profile || typeof profile.userId !== "string") return false;
        const uid = profile.userId.trim();
        if (!uid || uid.startsWith("line_guest_")) return false;
        const idToken = auth && typeof auth.idToken === "string" ? auth.idToken.trim() : "";
        const accessToken = auth && typeof auth.accessToken === "string" ? auth.accessToken.trim() : "";
        return Boolean(idToken || accessToken);
    }

    /**
     * 依使用者身分隔離按讚快取儲存鍵，防止切換帳號或匿名與登入混用
     */
    function getLikedStorageKey(accountId) {
        const uid = typeof accountId === "string" ? accountId.trim() : "";
        if (!uid || uid.startsWith("line_guest_")) {
            return "liked_projects_anon";
        }
        return `liked_projects_line_${uid}`;
    }

    /**
     * 讀取線上訪客公開意願（預設 false = 匿名逛校園，須由使用者主動開啟）
     */
    function getVisitorPublicOptIn(storage) {
        try {
            if (!storage) return false;
            return storage.getItem(VISITOR_PRIVACY_STORAGE_KEY) === "1";
        } catch (e) {
            return false;
        }
    }

    function setVisitorPublicOptIn(storage, enabled) {
        const flag = Boolean(enabled);
        try {
            if (storage) {
                storage.setItem(VISITOR_PRIVACY_STORAGE_KEY, flag ? "1" : "0");
            }
        } catch (e) { }
        return flag;
    }

    /**
     * 建構符合隱私設定的心跳 / 表情 payload（預設匿名不送真實名稱與頭像）
     */
    function buildVisitorPayload(options) {
        const opts = options || {};
        const publicProfile = Boolean(opts.publicProfile) && Boolean(opts.isVerifiedLine);
        return {
            action: opts.action || "heartbeat",
            idToken: opts.idToken || "",
            accessToken: opts.accessToken || "",
            publicProfile: publicProfile,
            displayName: publicProfile ? sanitizeText(opts.displayName, 30) : "校園夥伴",
            avatarUrl: publicProfile ? sanitizeImageUrl(opts.avatarUrl) : "",
            x: typeof opts.x === "number" ? opts.x : 0,
            z: typeof opts.z === "number" ? opts.z : 18,
            spot: sanitizeText(opts.spot || "free", 32),
            ...(opts.emote ? { emote: sanitizeText(opts.emote, 8) } : {})
        };
    }

    /**
     * 按讚狀態控制器：帳號隔離、防連點鎖、失敗自動回滾與可重試冪等請求
     */
    function createLikeController(deps) {
        const storage = deps.storage;
        const fetchImpl = deps.fetchImpl;
        const getApiUrl = deps.getApiUrl;
        const getAuth = deps.getAuth || (() => ({ idToken: "", accessToken: "", accountId: "" }));

        let currentAccountId = "";
        let likedMap = {};
        const pendingSet = new Set();
        const requestIdByProject = new Map();

        function loadForAccount(accountId) {
            currentAccountId = (accountId || "").trim();
            const key = getLikedStorageKey(currentAccountId);
            try {
                const raw = storage ? storage.getItem(key) : null;
                const parsed = raw ? JSON.parse(raw) : {};
                likedMap = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? { ...parsed } : {};
            } catch (e) {
                likedMap = {};
            }
            return { ...likedMap };
        }

        function saveCurrent() {
            const key = getLikedStorageKey(currentAccountId);
            try {
                if (storage) storage.setItem(key, JSON.stringify(likedMap));
            } catch (e) { }
        }

        /**
         * 帳號切換或後端同步：對已驗證帳號以後端 userLikedIds 為準覆寫，絕不混用前帳號紀錄
         */
        function syncFromServer(accountId, serverLikedIds) {
            currentAccountId = (accountId || "").trim();
            if (currentAccountId && !currentAccountId.startsWith("line_guest_") && Array.isArray(serverLikedIds)) {
                const fresh = {};
                serverLikedIds.forEach(pid => {
                    if (typeof pid === "string" && pid.trim()) fresh[pid.trim()] = true;
                });
                likedMap = fresh;
                saveCurrent();
            } else {
                loadForAccount(currentAccountId);
            }
            return { ...likedMap };
        }

        function isLiked(projectId) {
            return Boolean(likedMap[projectId]);
        }

        function isPending(projectId) {
            return pendingSet.has(projectId);
        }

        function getLikedMap() {
            return { ...likedMap };
        }

        async function submitLike(projectId, countsObj, onUpdate) {
            const pid = sanitizeText(projectId, 80);
            if (!pid) return { ok: false, reason: "invalid_project" };
            if (likedMap[pid]) return { ok: true, alreadyLiked: true, count: countsObj[pid] || 0 };
            if (pendingSet.has(pid)) return { ok: false, reason: "in_flight" };

            const prevCount = countsObj[pid] || 0;
            const prevLiked = Boolean(likedMap[pid]);
            const clientRequestId = requestIdByProject.get(pid) || createClientRequestId("like");
            requestIdByProject.set(pid, clientRequestId);

            pendingSet.add(pid);
            countsObj[pid] = prevCount + 1;
            if (typeof onUpdate === "function") onUpdate();

            const apiUrl = typeof getApiUrl === "function" ? getApiUrl() : "";
            if (!apiUrl) {
                likedMap[pid] = true;
                saveCurrent();
                pendingSet.delete(pid);
                requestIdByProject.delete(pid);
                if (typeof onUpdate === "function") onUpdate();
                return { ok: true, localOnly: true, count: countsObj[pid] };
            }

            try {
                const auth = getAuth() || {};
                const res = await fetchImpl(apiUrl, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({
                        action: "addLike",
                        projectId: pid,
                        idToken: auth.idToken || "",
                        accessToken: auth.accessToken || "",
                        clientRequestId: clientRequestId
                    })
                });
                if (!res || !res.ok) {
                    throw new Error(`HTTP ${res ? res.status : "NETWORK"}`);
                }
                const data = await res.json();
                if (!data || data.status !== "ok") {
                    throw new Error((data && data.message) || "後端拒絕按讚請求");
                }
                if (typeof data.count === "number") {
                    countsObj[pid] = data.count;
                }
                likedMap[pid] = true;
                saveCurrent();
                requestIdByProject.delete(pid);
                return {
                    ok: true,
                    alreadyLiked: Boolean(data.alreadyLiked),
                    count: countsObj[pid]
                };
            } catch (err) {
                // 失敗完整回滾，允許使用者再次點擊重試（沿用同一個 clientRequestId 確保冪等）
                countsObj[pid] = prevCount;
                if (prevLiked) {
                    likedMap[pid] = true;
                } else {
                    delete likedMap[pid];
                }
                saveCurrent();
                return {
                    ok: false,
                    retryable: true,
                    error: err && err.message ? err.message : "網路同步失敗",
                    count: prevCount
                };
            } finally {
                pendingSet.delete(pid);
                if (typeof onUpdate === "function") onUpdate();
            }
        }

        return {
            loadForAccount,
            syncFromServer,
            isLiked,
            isPending,
            getLikedMap,
            submitLike
        };
    }

    /**
     * 許願提交控制器：防重複送出、保留 clientRequestId 供重試冪等、確認 HTTP 與業務成功後才算完成
     */
    function createWishController(deps) {
        const fetchImpl = deps.fetchImpl;
        const getApiUrl = deps.getApiUrl;
        const getAuth = deps.getAuth || (() => ({ idToken: "", accessToken: "" }));

        let inFlight = false;

        function isSubmitting() {
            return inFlight;
        }

        async function submitWish(payload) {
            if (inFlight) {
                return { ok: false, reason: "in_flight", error: "正在送出中，請稍候" };
            }
            const content = sanitizeText(payload && payload.content, 150);
            if (!content) {
                return { ok: false, reason: "empty_content", error: "請先輸入許願內容" };
            }

            const nickname = sanitizeText(payload && payload.nickname, 30) || "熱血老師 / 訪客";
            const category = sanitizeText(payload && payload.category, 20) || "teacher";
            const wantNotify = Boolean(payload && payload.wantNotify);
            const avatarUrl = sanitizeImageUrl(payload && payload.avatarUrl);
            const clientRequestId = sanitizeText(payload && payload.clientRequestId, 64) || createClientRequestId("wish");

            const apiUrl = typeof getApiUrl === "function" ? getApiUrl() : "";
            if (!apiUrl) {
                return {
                    ok: true,
                    localOnly: true,
                    clientRequestId,
                    wish: {
                        nickname,
                        category,
                        content,
                        avatarUrl,
                        hasNotify: false,
                        status: "open",
                        syncState: "synced",
                        date: new Date().toISOString().slice(0, 10)
                    }
                };
            }

            inFlight = true;
            try {
                const auth = getAuth() || {};
                const res = await fetchImpl(apiUrl, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({
                        action: "addWish",
                        nickname,
                        category,
                        content,
                        avatarUrl,
                        wantNotify,
                        idToken: auth.idToken || "",
                        accessToken: auth.accessToken || "",
                        clientRequestId
                    })
                });
                if (!res || !res.ok) {
                    throw new Error(`HTTP ${res ? res.status : "NETWORK"}`);
                }
                const data = await res.json();
                if (!data || data.status !== "ok") {
                    throw new Error((data && data.message) || "後端拒絕許願請求");
                }
                const serverWish = data.wish && typeof data.wish === "object" ? data.wish : {
                    nickname,
                    category,
                    content,
                    avatarUrl,
                    hasNotify: wantNotify,
                    status: "open",
                    date: new Date().toISOString().slice(0, 10)
                };
                return {
                    ok: true,
                    duplicate: Boolean(data.duplicate),
                    clientRequestId,
                    wish: {
                        ...serverWish,
                        avatarUrl: sanitizeImageUrl(serverWish.avatarUrl || ""),
                        syncState: "synced"
                    }
                };
            } catch (err) {
                return {
                    ok: false,
                    retryable: true,
                    clientRequestId,
                    error: err && err.message ? err.message : "網路或伺服器異常，請重試"
                };
            } finally {
                inFlight = false;
            }
        }

        return {
            isSubmitting,
            submitWish
        };
    }

    function getPinnedTools(storage) {
        try {
            if (!storage) return [];
            const raw = storage.getItem(PINNED_TOOLS_STORAGE_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(arr)) return [];
            return arr.filter(id => typeof id === "string" && id.trim()).slice(0, MAX_PINNED_TOOLS);
        } catch (e) {
            return [];
        }
    }

    function togglePinnedTool(storage, projectId) {
        const pid = sanitizeText(projectId, 80);
        if (!pid) return { pinned: false, list: getPinnedTools(storage) };
        const list = getPinnedTools(storage);
        const idx = list.indexOf(pid);
        let pinned = false;
        if (idx >= 0) {
            list.splice(idx, 1);
            pinned = false;
        } else {
            if (list.length >= MAX_PINNED_TOOLS) list.pop();
            list.unshift(pid);
            pinned = true;
        }
        try {
            if (storage) storage.setItem(PINNED_TOOLS_STORAGE_KEY, JSON.stringify(list));
        } catch (e) { }
        return { pinned, list };
    }

    function getSavedViewMode(storage) {
        try {
            if (!storage) return "campus";
            return storage.getItem(VIEW_MODE_STORAGE_KEY) === "list" ? "list" : "campus";
        } catch (e) {
            return "campus";
        }
    }

    function saveViewMode(storage, mode) {
        const clean = mode === "list" ? "list" : "campus";
        try {
            if (storage) storage.setItem(VIEW_MODE_STORAGE_KEY, clean);
        } catch (e) { }
        return clean;
    }

    /**
     * 非阻塞匿名工具點擊量測（不延遲開分頁、不傳個人個資）
     */
    function trackToolClick(apiUrl, projectId, sendBeaconFn, fetchFn) {
        const url = sanitizeImageUrl(apiUrl || "");
        const pid = sanitizeText(projectId, 80);
        if (!url || !pid) return false;
        const payload = JSON.stringify({ action: "trackAppEvent", app: "portal_click", event: pid });
        try {
            if (typeof sendBeaconFn === "function") {
                const blob = typeof Blob !== "undefined" ? new Blob([payload], { type: "text/plain;charset=utf-8" }) : payload;
                if (sendBeaconFn(url, blob)) return true;
            }
        } catch (e) { }
        try {
            if (typeof fetchFn === "function") {
                fetchFn(url, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: payload,
                    keepalive: true
                }).catch(() => { });
                return true;
            }
        } catch (e) { }
        return false;
    }

    return {
        VISITOR_PRIVACY_STORAGE_KEY,
        PINNED_TOOLS_STORAGE_KEY,
        VIEW_MODE_STORAGE_KEY,
        MAX_PINNED_TOOLS,
        ACCESS_BADGE_META,
        TEACHING_SCENARIOS,
        getAccessBadgeMeta,
        filterProjectsByScenario,
        sanitizeImageUrl,
        sanitizeText,
        createClientRequestId,
        isRealLineUser,
        getLikedStorageKey,
        getVisitorPublicOptIn,
        setVisitorPublicOptIn,
        buildVisitorPayload,
        createLikeController,
        createWishController,
        getPinnedTools,
        togglePinnedTool,
        getSavedViewMode,
        saveViewMode,
        trackToolClick
    };
});
