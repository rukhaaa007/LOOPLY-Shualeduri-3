// Smart Match engine for comparing Lost and Found items across:
// title, category, color, description, location, and image signatures.

function tokenize(text) {
  if (!text || typeof text !== 'string') return new Set();
  return new Set(
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2)
  );
}

function jaccardSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function normalizeString(str) {
  return (str || '').toString().trim().toLowerCase();
}

function computeImageSignature(images) {
  if (!Array.isArray(images) || images.length === 0) return '';
  const first = images[0] || '';
  if (!first) return '';
  if (first.startsWith('data:image')) {
    // Simple deterministic length/header bucket for uploaded images
    return first.slice(0, 64) + ':' + Math.round(first.length / 200);
  }
  return first.toLowerCase().split('?')[0];
}

function computeMatchScore(itemA, itemB) {
  const reasons = [];
  let score = 0;

  // Category (25%)
  const catA = normalizeString(itemA.category);
  const catB = normalizeString(itemB.category);
  if (catA && catB && catA === catB) {
    score += 25;
    reasons.push('category');
  }

  // Color (18%)
  const colorA = normalizeString(itemA.color);
  const colorB = normalizeString(itemB.color);
  if (colorA && colorB && colorA === colorB) {
    score += 18;
    reasons.push('color');
  }

  // Location (17%)
  const locA = tokenize(itemA.location);
  const locB = tokenize(itemB.location);
  const locSim = jaccardSimilarity(locA, locB);
  if (locSim > 0) {
    score += Math.round(locSim * 17);
    if (locSim >= 0.3) reasons.push('location');
  }

  // Title (20%)
  const titleA = tokenize(itemA.title);
  const titleB = tokenize(itemB.title);
  const titleSim = jaccardSimilarity(titleA, titleB);
  if (titleSim > 0) {
    score += Math.round(titleSim * 20);
    if (titleSim >= 0.2) reasons.push('title');
  }

  // Description (15%)
  const descA = tokenize(itemA.description);
  const descB = tokenize(itemB.description);
  const descSim = jaccardSimilarity(descA, descB);
  if (descSim > 0) {
    score += Math.round(descSim * 15);
    if (descSim >= 0.15) reasons.push('description');
  }

  // Image similarity (5%)
  const sigA = computeImageSignature(itemA.images);
  const sigB = computeImageSignature(itemB.images);
  if (sigA && sigB && sigA === sigB) {
    score += 5;
    reasons.push('image');
  }

  // Bonus boost when category, color, and location all match strongly
  if (catA === catB && colorA && colorB && colorA === colorB && locSim >= 0.3) {
    score = Math.min(98, score + 12);
  }

  return {
    probability: Math.max(0, Math.min(99, Math.round(score))),
    reasons,
  };
}

function findMatchesForItem(targetItem, allItems, minProbability = 30) {
  const oppositeType =
    targetItem.type === 'lost' ? 'found' : targetItem.type === 'found' ? 'lost' : null;
  if (!oppositeType) return [];

  return allItems
    .filter((item) => item.id !== targetItem.id && item.type === oppositeType && item.status !== 'removed')
    .map((candidate) => {
      const { probability, reasons } = computeMatchScore(targetItem, candidate);
      return {
        item: candidate,
        probability,
        reasons,
      };
    })
    .filter((m) => m.probability >= minProbability)
    .sort((a, b) => b.probability - a.probability);
}

function findAllSmartMatches(allItems, minProbability = 35) {
  const lostItems = allItems.filter((i) => i.type === 'lost' && i.status !== 'removed');
  const foundItems = allItems.filter((i) => i.type === 'found' && i.status !== 'removed');
  const matches = [];

  for (const lost of lostItems) {
    for (const found of foundItems) {
      const { probability, reasons } = computeMatchScore(lost, found);
      if (probability >= minProbability) {
        matches.push({
          id: `${lost.id}__${found.id}`,
          lostItem: lost,
          foundItem: found,
          probability,
          reasons,
        });
      }
    }
  }

  return matches.sort((a, b) => b.probability - a.probability);
}

module.exports = {
  computeMatchScore,
  findMatchesForItem,
  findAllSmartMatches,
};
