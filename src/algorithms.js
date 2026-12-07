import { categories, occasions } from './catalog.js';

const getWeightedScore = (factors) => {
  const included = factors.filter(([value]) => value !== null);
  const weight = included.reduce((sum, [, factorWeight]) => sum + factorWeight, 0);
  if (!weight) return 0;
  return included.reduce((sum, [value, factorWeight]) => sum + value * factorWeight, 0) * 100 / weight;
};

export const peso = (amount) => `₱${new Intl.NumberFormat('en-PH').format(amount)}`;

export function mealAvailability(branch, mealId) {
  if (!mealId || !branch || branch.status !== 'open' || !branch.unavailable) return null;
  return !branch.unavailable.includes(mealId);
}

export function rankMeals(menu, { budget, category, occasion, diners, branch }) {
  return menu.filter((meal) => {
    const [min, max] = meal.servings;
    return (!budget || meal.price <= budget)
      && (!diners || (diners >= min && diners <= max))
      && mealAvailability(branch, meal.id) !== false;
  }).map((meal) => {
    const preferenceMatch = category ? Number(meal.categories.includes(category)) : null;
    const occasionFit = occasion ? Number(meal.occasions.includes(occasion)) : null;
    const budgetFit = budget ? 1 - meal.price / budget : null;
    const servingFit = diners ? diners / meal.servings[1] : null;
    const reasons = [];

    if (preferenceMatch === 1) reasons.push(`Matches your ${categories[category]} craving`);
    if (preferenceMatch === 0) reasons.push('A different craving to try');
    if (occasionFit === 1) reasons.push(`Fits a ${occasions[occasion].toLowerCase()} meal`);
    if (budgetFit !== null) reasons.push(budgetFit ? `${peso(budget - meal.price)} under budget` : 'Fits your exact budget');
    if (servingFit !== null) reasons.push(`Serves your group of ${diners}`);
    if (branch) {
      reasons.push(mealAvailability(branch, meal.id) ? 'Available in the demo at this branch' : 'Check availability with your delivery partner');
    }

    return {
      ...meal,
      reasons,
      score: getWeightedScore([[preferenceMatch, 40], [occasionFit, 30], [budgetFit, 20], [servingFit, 10]]),
    };
  }).sort((a, b) => b.score - a.score || a.price - b.price || a.id.localeCompare(b.id));
}

export function haversineKm(origin, destination) {
  const radians = (angle) => angle * Math.PI / 180;
  const [lat1, lng1] = origin.map(radians);
  const [lat2, lng2] = destination.map(radians);
  const haversine = Math.sin((lat2 - lat1) / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin((lng2 - lng1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

export function rankBranches(directory, origin, mealId) {
  return directory.filter((branch) => branch.status !== 'closed' && branch.serviceable !== false)
    .map((branch) => {
      const distance = haversineKm(origin, branch.coordinates);
      const availability = mealAvailability(branch, mealId);
      return {
        ...branch,
        distance,
        availability,
        score: getWeightedScore([
          [1 / (1 + distance / 5), 35],
          [availability === null ? null : Number(availability), 30],
          [branch.fulfillmentScore ?? null, 20],
          [branch.reliabilityScore ?? null, 15],
        ]),
      };
    })
    .sort((a, b) => b.score - a.score || a.distance - b.distance || a.id.localeCompare(b.id));
}

export const sentiments = ['Positive', 'Neutral', 'Mixed', 'Negative'];

const positive = [
  'delicious', 'tasty', 'good', 'great', 'excellent', 'crispy', 'fresh', 'love', 'loved', 'hot',
  'friendly', 'helpful', 'polite', 'accommodating', 'quick', 'fast', 'on time', 'affordable',
  'worth it', 'thank you', 'masarap', 'sarap', 'masustansya', 'mabait', 'mabilis', 'mainit', 'sulit', 'mura',
];
const negative = [
  'bad', 'awful', 'terrible', 'cold', 'soggy', 'burnt', 'undercooked', 'rude', 'unfriendly',
  'slow', 'late', 'delayed', 'missing', 'incomplete', 'wrong', 'expensive', 'overpriced', 'too long',
  'disappointed', 'hilaw', 'sunog', 'panis', 'malamig', 'matagal', 'mabagal', 'kulang', 'mali', 'mahal', 'masungit',
];
const negations = new Set(['not', 'no', 'never', "wasn't", "isn't", 'hindi', 'di', "'di", 'walang', 'wala']);
const boundaries = new Set(['but', 'pero', 'however', 'although', 'kaso', 'yet']);
const topicWords = {
  'Food quality': ['chickenjoy', 'chicken', 'food', 'taste', 'crispy', 'delicious', 'soggy', 'cold', 'fresh', 'masarap', 'sarap', 'malamig', 'mainit', 'hilaw', 'panis', 'spaghetti', 'gravy'],
  Delivery: ['delivery', 'rider', 'driver', 'arrived', 'late', 'delayed', 'on time', 'dumating', 'matagal dumating'],
  Service: ['service', 'staff', 'crew', 'cashier', 'friendly', 'polite', 'helpful', 'accommodating', 'rude', 'mabait', 'masungit', 'serbisyo'],
  'Order accuracy': ['wrong', 'missing', 'incomplete', 'wrong order', 'kulang', 'mali', 'incorrect', 'item was missing'],
  Pricing: ['price', 'prices', 'pricing', 'expensive', 'overpriced', 'affordable', 'mahal', 'sulit', 'mura', 'presyo'],
};
export const topics = Object.keys(topicWords);

export function redactFeedback(input) {
  return input.trim()
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[removed]')
    .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, '[removed]')
    .replace(/\b(?:order|reference|tracking)\s*(?:number|no\.?|id|#)\s*[:#-]?\s*[a-z]*\d[\w-]*/gi, '[removed]')
    .replace(/(?:\+?\d[\d(). -]{7,}\d)/g, '[removed]')
    .trim();
}

function tokenize(comment) {
  return comment.toLowerCase().replaceAll('’', "'").match(/[\p{L}\p{N}']+/gu) ?? [];
}

function matchingPositions(tokens, phrase) {
  const phraseTokens = tokenize(phrase);
  return tokens.flatMap((_, index) => phraseTokens.every((word, offset) => tokens[index + offset] === word) ? [index] : []);
}

function isNegated(tokens, position) {
  for (let index = position - 1; index >= Math.max(0, position - 2); index--) {
    if (boundaries.has(tokens[index])) return false;
    if (negations.has(tokens[index])) return true;
  }
  return false;
}

export function classifyFeedback(comment, rating) {
  const content = comment.replaceAll('[removed]', '').trim();
  const tokens = tokenize(content);
  const positiveHits = positive.flatMap((phrase) => matchingPositions(tokens, phrase));
  const negativeHits = negative.flatMap((phrase) => matchingPositions(tokens, phrase));
  const signals = [
    ...positiveHits.map((index) => isNegated(tokens, index) ? -1 : 1),
    ...negativeHits.map((index) => isNegated(tokens, index) ? 1 : -1),
  ];
  const hasPositive = signals.includes(1);
  const hasNegative = signals.includes(-1);
  const ratingSentiment = rating >= 4 ? 'Positive' : rating > 0 && rating <= 2 ? 'Negative' : 'Neutral';
  let sentiment = tokens.length ? 'Neutral' : ratingSentiment;
  if (hasPositive && hasNegative) sentiment = 'Mixed';
  else if (hasPositive) sentiment = 'Positive';
  else if (hasNegative) sentiment = 'Negative';

  const labels = topics.filter((topic) => topicWords[topic].some((phrase) => matchingPositions(tokens, phrase).length));
  const disagreement = Boolean(rating && tokens.length && ratingSentiment !== sentiment);
  return { sentiment, topics: labels, needsReview: Boolean(content && (!signals.length || !labels.length || disagreement)) };
}
