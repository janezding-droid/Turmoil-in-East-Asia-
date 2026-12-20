"use strict";
var Logistics;
(function (Logistics) {
    const dirs = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
    const near = (h) => dirs.map(([a, b]) => (h.q + a) + ',' + (h.r + b));
    const dist = (a, b) => Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.q + a.r - b.q - b.r));
    Logistics.labels = { arms: '步兵裝備', heavy: '重型裝備', hull: '艦艇零件', aero: '航空器材' };
    Logistics.cost = { arms: 2, heavy: 4, hull: 6, aero: 5 };
    function stock(f) { return f.stock ??= { arms: 32, heavy: 21, hull: 18, aero: 16 }; }
    Logistics.stock = stock;
    function kind(u) { return u.branch === 'air' ? 'aero' : u.branch === 'navy' ? 'hull' : u.lt === 'tank' || u.lt === 'art' ? 'heavy' : 'arms'; }
    Logistics.kind = kind;
    function make(f, k, qty) {
        const count = Math.max(0, Math.min(120 - stock(f)[k], Math.floor(f.ic / Logistics.cost[k]), Math.floor(qty)));
        f.ic -= count * Logistics.cost[k];
        stock(f)[k] += count;
        return count;
    }
    Logistics.make = make;
    function need(u) { return kind(u) === 'arms' ? 3 : 4; }
    Logistics.need = need;
    function repair(f, u, points, sup) {
        const k = kind(u), n = Math.ceil(points / 25), mp = Math.ceil(points * (k === 'arms' ? 6 : 3));
        if (points <= 0 || stock(f)[k] < n || f.mp < mp || f.sup < sup)
            return false;
        stock(f)[k] -= n;
        f.mp -= mp;
        f.sup -= sup;
        return true;
    }
    Logistics.repair = repair;
    function init(s) {
        for (const f of Object.values(s.fac)) {
            stock(f);
            f.line ??= 'auto';
            f.support ??= 65;
        }
        s.plans ??= ['manual', 'guard', 'repair', 'advance'];
        if (s.rails)
            return;
        s.rails = [];
        const cities = Object.values(s.cities), seen = new Set();
        for (const c of cities) {
            const h = s.hexes[c.hk];
            const links = cities.filter(d => c !== d && dist(h, s.hexes[d.hk]) <= 9).sort((a, b) => dist(h, s.hexes[a.hk]) - dist(h, s.hexes[b.hk])).slice(0, 3);
            for (const d of links) {
                let key = [c.id, d.id].sort().join('/');
                if (seen.has(key))
                    continue;
                seen.add(key);
                let line = [c.hk], end = s.hexes[d.hk];
                for (let i = 0; i < 10 && line.at(-1) !== d.hk; i++) {
                    const last = s.hexes[line.at(-1)];
                    const next = near(last).filter(k => s.hexes[k]?.isLand && dist(s.hexes[k], end) < dist(last, end)).sort((a, b) => Number(s.hexes[a].terrain === 'mountain') - Number(s.hexes[b].terrain === 'mountain'))[0];
                    if (!next)
                        break;
                    line.push(next);
                }
                if (line.at(-1) === d.hk)
                    s.rails.push(line);
            }
        }
    }
    Logistics.init = init;
    let ref, turn = -1;
    const nets = new Map();
    function invalidate() { ref = undefined; }
    Logistics.invalidate = invalidate;
    function net(s, id) {
        if (ref !== s || turn !== s.turn) {
            init(s);
            ref = s;
            turn = s.turn;
            nets.clear();
        }
        const cached = nets.get(id);
        if (cached)
            return cached;
        const score = new Map(), ports = [], rail = new Set(), q = [];
        const own = (k) => s.hexes[k]?.owner === id;
        for (const path of s.rails)
            if (path.every(own))
                for (const k of path)
                    rail.add(k);
        for (const c of Object.values(s.cities))
            if (own(c.hk)) {
                if (c.port)
                    ports.push(s.hexes[c.hk]);
                if (c.port || c.vp >= 4) {
                    score.set(c.hk, 16);
                    q.push(c.hk);
                }
                else {
                    score.set(c.hk, 6);
                    q.push(c.hk);
                }
            }
        for (let i = 0; i < q.length; i++) {
            const k = q[i], v = score.get(k);
            for (const n of near(s.hexes[k])) {
                const h = s.hexes[n];
                if (!h?.isLand || !own(n))
                    continue;
                const left = v - (rail.has(n) && rail.has(k) ? 0.5 : h.terrain === 'mountain' ? 3 : 2);
                if (left > (score.get(n) || 0)) {
                    score.set(n, left);
                    q.push(n);
                }
            }
        }
        const result = { score, ports, rail };
        nets.set(id, result);
        return result;
    }
    Logistics.net = net;
    function level(s, u) {
        const h = s.hexes[u.hk], n = net(s, u.faction);
        if (!h)
            return 0;
        if (u.embarked || u.branch === 'navy') {
            const d = Math.min(...n.ports.map(p => dist(h, p)));
            return d <= 5 ? 2 : d <= 13 ? 1 : 0;
        }
        const a = n.score.get(u.hk) || 0;
        if (a >= 7)
            return 2;
        if (a > 0 || near(h).some(k => (n.score.get(k) || 0) >= 3))
            return 1;
        return u.faction === 'PRC' && h.terrain !== 'sea' ? 1 : 0;
    }
    Logistics.level = level;
    function settle(s, fraction) {
        invalidate();
        init(s);
        for (const [id, f] of Object.entries(s.fac)) {
            const a = stock(f);
            if (f.line === 'auto') {
                for (const k of Object.keys(Logistics.labels))
                    if (a[k] < 15)
                        make(f, k, Math.min(22 - a[k], Math.round((k === 'arms' || k === 'heavy' ? 9 : 4) * fraction)));
            }
            else if (f.line && f.line !== 'stop')
                make(f, f.line, Math.round(10 * fraction));
            const force = s.units.filter(u => u.faction === id);
            let isolated = 0;
            for (const u of force) {
                const lv = level(s, u);
                if (lv < 2)
                    u.move = Math.min(u.move, Math.max(1, u.maxMove - (2 - lv)));
                if (!lv) {
                    isolated++;
                    u.hp = Math.max(1, u.hp - Math.ceil(u.maxHp * .045 * fraction));
                }
            }
            f.support = Math.min(100, Math.max(0, (f.support ?? 65) + (isolated > force.length * .22 ? -2 : 1)));
        }
    }
    Logistics.settle = settle;
    function peace(ratio, support, id) {
        const bias = { JPN: -14, SOV: -6, UK: 3, USA: 2, PRC: -8, ROC: -4 };
        return Math.min(ratio < 1 ? 20 : 95, Math.max(3, Math.round(18 + (ratio - 1) * 91 + (65 - support) * .16 + (bias[id] || 0))));
    }
    Logistics.peace = peace;
})(Logistics || (Logistics = {}));
var CampaignSave;
(function (CampaignSave) {
    function record(a) { return !!a && typeof a === 'object' && !Array.isArray(a); }
    function numeric(a) { return typeof a === 'number' && Number.isFinite(a) && a >= 0; }
    function validate(r) {
        if (!record(r) || !record(r.fac) || !record(r.gens) || !record(r.wars))
            return false;
        if (!Number.isInteger(r.schemaVersion ?? 1) || Number(r.schemaVersion ?? 1) < 1 || Number(r.schemaVersion ?? 1) > 3)
            return false;
        if (!numeric(r.turn) || !Number.isInteger(r.turn) || !Number.isFinite(r.date) || !Number.isFinite(new Date(Number(r.date)).valueOf()))
            return false;
        if (r.plans !== undefined && (!Array.isArray(r.plans) || r.plans.length !== 4 || !r.plans.every(p => ['manual', 'guard', 'repair', 'advance'].includes(p))))
            return false;
        if (r.awards !== undefined && (!Array.isArray(r.awards) || !r.awards.every(a => typeof a === 'string')))
            return false;
        for (const f of Object.values(r.fac)) {
            if (!record(f) || !['ic', 'mp', 'pp', 'sup'].every(k => numeric(f[k])))
                return false;
            if (f.stock !== undefined) {
                const a = f.stock;
                if (!record(a) || !Object.keys(Logistics.labels).every(k => numeric(a[k])))
                    return false;
            }
            if (f.line !== undefined && !['arms', 'heavy', 'hull', 'aero', 'auto', 'stop'].includes(String(f.line)))
                return false;
        }
        const ids = new Set();
        for (const list of [r.units, r.airWings]) {
            if (!Array.isArray(list))
                return false;
            for (const u of list) {
                if (!record(u) || typeof u.id !== 'string' || ids.has(u.id) || typeof u.hk !== 'string' || !numeric(u.hp) || !numeric(u.maxHp) || !numeric(u.range) || Number(u.range) > 100)
                    return false;
                ids.add(u.id);
            }
        }
        return true;
    }
    CampaignSave.validate = validate;
    function migrate(r) {
        if (!validate(r))
            throw Error('存檔版本或內容無效');
        const data = JSON.parse(JSON.stringify(r));
        if (!data._slim)
            delete data.rails;
        data.plans ??= ['manual', 'guard', 'repair', 'advance'];
        data.awards ??= [];
        data.tutorial ??= -1;
        return data;
    }
    CampaignSave.migrate = migrate;
})(CampaignSave || (CampaignSave = {}));
