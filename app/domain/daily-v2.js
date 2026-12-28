(function relayDailyV2Factory(root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.RelayDailyV2 = api;
})(
  typeof window === "undefined" ? null : window,
  function createRelayDailyV2() {
    var kstDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    function getKstDateKey(now) {
      return kstDate.format(now || new Date());
    }

    function addKstDays(dateKey, days) {
      var parts = String(dateKey).split("-").map(Number);
      var utc = Date.UTC(parts[0], parts[1] - 1, parts[2] + days, 3, 0, 0);
      return getKstDateKey(new Date(utc));
    }

    function hashSeed(value) {
      var hash = 2166136261;
      for (var i = 0; i < value.length; i += 1) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      return hash >>> 0;
    }

    function seededRandom(seed) {
      var value = seed >>> 0;
      return function random() {
        value += 0x6d2b79f5;
        var result = value;
        result = Math.imul(result ^ (result >>> 15), result | 1);
        result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
        return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
      };
    }

    function shuffle(items, random) {
      var copy = items.slice();
      for (var i = copy.length - 1; i > 0; i -= 1) {
        var j = Math.floor(random() * (i + 1));
        var tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy;
    }

    function defaultRules() {
      return {
        timezone: "Asia/Seoul",
        slotCount: 5,
        revision: 1,
        minMechanicsPerDay: 4,
        cooldownDays: 7,
        eligibleStatuses: ["preliminary-eligible"],
        houseCreators: [],
      };
    }

    // 운영자 계정이 아닌, GitHub 이름을 밝힌 만든이의 게임
    function isCommunityEntry(entry, rules) {
      var github = String((entry && entry.creator && entry.creator.github) || "")
        .trim()
        .toLowerCase();
      var house = ((rules && rules.houseCreators) || []).map((name) =>
        String(name).toLowerCase(),
      );
      return Boolean(github) && house.length > 0 && !house.includes(github);
    }

    function isEligible(entry, rules, dateKey) {
      var review = entry && entry.review;
      if (!review) return false;
      if (review.officialEligible !== true || typeof review.mechanic !== "string" || !review.mechanic.trim()) return false;
      if (dateKey && review.eligibleFrom && dateKey < review.eligibleFrom)
        return false;
      var statuses =
        (rules && rules.eligibleStatuses) || defaultRules().eligibleStatuses;
      return statuses.indexOf(review.status) !== -1;
    }

    function mechanicOf(entry) {
      return (entry && entry.review && entry.review.mechanic) || "";
    }

    function uniqueNewestFirst(recentIds) {
      var ordered = [];
      var seen = new Set();
      (recentIds || []).forEach((id) => {
        if (!id || seen.has(id)) return;
        seen.add(id);
        ordered.push(id);
      });
      return ordered;
    }

    function mechanicCount(entries) {
      var mechanics = new Set();
      entries.forEach((entry) => {
        var mechanic = mechanicOf(entry);
        if (mechanic) mechanics.add(mechanic);
      });
      return mechanics.size;
    }

    function availableWithCooldown(pool, recentIds, slotCount, minMechanics) {
      var cooledNewestFirst = uniqueNewestFirst(recentIds);
      var keepCool = new Set();
      for (var i = 0; i < cooledNewestFirst.length; i += 1) {
        var trial = new Set(keepCool);
        trial.add(cooledNewestFirst[i]);
        var remaining = pool.filter((entry) => !trial.has(entry.id));
        if (remaining.length < slotCount) break;
        if (mechanicCount(remaining) < minMechanics) break;
        keepCool = trial;
      }
      return pool.filter((entry) => !keepCool.has(entry.id));
    }

    function pickRoute(pool, dateKey, rules, recentIds) {
      var config = Object.assign(defaultRules(), rules || {});
      var random = seededRandom(hashSeed(dateKey + ":v2:r" + config.revision));
      var available = availableWithCooldown(
        pool,
        recentIds,
        config.slotCount,
        config.minMechanicsPerDay,
      );
      if (available.length < config.slotCount) available = pool.slice();
      var ordered = shuffle(available, random);
      var community = ordered.filter((entry) => isCommunityEntry(entry, config));
      var debuts = community
        .filter((entry) => (entry.review.debutOn || entry.review.eligibleFrom) === dateKey)
        .sort((a, b) => a.review.debutOrder - b.review.debutOrder);
      var selected = [];
      var mechanics = new Set();

      function tryPick(candidates, repeatLimit) {
        for (
          var i = 0;
          i < candidates.length && selected.length < config.slotCount;
          i += 1
        ) {
          var entry = candidates[i];
          if (selected.some((item) => item.id === entry.id)) continue;
          var mechanic = mechanicOf(entry);
          var repeats = selected.length - mechanics.size;
          if (mechanic && mechanics.has(mechanic) && repeats >= repeatLimit)
            continue;
          selected.push(entry);
          if (mechanic) mechanics.add(mechanic);
        }
      }

      // 첫 소개 순서를 지키고 남은 자리에서 조작 방식을 최대한 다양하게 채운다.
      tryPick(debuts, Infinity);
      var spareRepeats = Math.max(config.slotCount - config.minMechanicsPerDay, selected.length - mechanics.size);
      tryPick(community, spareRepeats);
      tryPick(ordered, 0);
      tryPick(ordered, Infinity);

      if (selected.length < config.slotCount) {
        throw new Error(
          "eligible pool cannot fill " +
            config.slotCount +
            " slots on " +
            dateKey,
        );
      }
      if (mechanics.size < config.slotCount - spareRepeats) {
        throw new Error(
          "eligible pool cannot provide " +
            (config.slotCount - spareRepeats) +
            " mechanics on " +
            dateKey,
        );
      }
      return selected.slice(0, config.slotCount);
    }

    function eligiblePool(catalog, rules, dateKey) {
      return (catalog || []).filter((entry) =>
        isEligible(entry, rules, dateKey),
      );
    }

    function buildChallenge(catalog, dateKey, rules, recentByDay) {
      var config = Object.assign(defaultRules(), rules || {});
      var key = dateKey || getKstDateKey();
      var recentIds = [];
      for (var i = 1; i <= config.cooldownDays; i += 1) {
        var previous = recentByDay && recentByDay[addKstDays(key, -i)];
        (previous || []).forEach((id) => {
          recentIds.push(id);
        });
      }
      var route = pickRoute(
        eligiblePool(catalog, config, key).filter((entry) =>
          !entry.review.debutOn || entry.review.debutOn <= key,
        ),
        key,
        config,
        recentIds,
      );
      return {
        id: "daily-" + key + "-r" + config.revision,
        dateKey: key,
        revision: config.revision,
        timezone: config.timezone,
        rankedWrites: false,
        stages: route.map((entry) => ({
          id: entry.id,
          title: entry.title,
          path: entry.path,
          creator: entry.creator,
          genre: entry.genre,
          clearCondition: entry.clearCondition,
          thumbnail: entry.thumbnail,
          mechanic: mechanicOf(entry),
        })),
      };
    }

    function simulateRange(catalog, startDateKey, days, rules) {
      var recentByDay = rules && rules.cycleStart && startDateKey > rules.cycleStart
        ? historyBefore(catalog, startDateKey, rules)
        : {};
      var challenges = [];
      for (var i = 0; i < days; i += 1) {
        var dateKey = addKstDays(startDateKey, i);
        var challenge = buildChallenge(catalog, dateKey, rules, recentByDay);
        recentByDay[dateKey] = challenge.stages.map((stage) => stage.id);
        challenges.push(challenge);
      }
      return challenges;
    }

    // 실제로 나온 코스를 알아야 7일 쉬기가 지켜지므로 cycleStart부터 하루씩 이어서 계산한다.
    function historyBefore(catalog, dateKey, rules) {
      var config = Object.assign(defaultRules(), rules || {});
      var day = addKstDays(dateKey, -config.cooldownDays);
      if (config.cycleStart && config.cycleStart <= dateKey) day = config.cycleStart;
      var recentByDay = {};
      for (; day < dateKey; day = addKstDays(day, 1)) {
        recentByDay[day] = buildChallenge(
          catalog,
          day,
          config,
          recentByDay,
        ).stages.map((stage) => stage.id);
      }
      return recentByDay;
    }

    return {
      getKstDateKey: getKstDateKey,
      addKstDays: addKstDays,
      defaultRules: defaultRules,
      eligiblePool: eligiblePool,
      isCommunityEntry: isCommunityEntry,
      buildChallenge: buildChallenge,
      simulateRange: simulateRange,
      historyBefore: historyBefore,
    };
  },
);
