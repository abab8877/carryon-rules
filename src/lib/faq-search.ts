import type { Faq } from './types';

function normalize(value: string) {
  return value.toLocaleLowerCase('ko-KR').replace(/[\s\p{P}\p{S}]/gu, '');
}

function bigrams(value: string) {
  const normalized = normalize(value);
  if (normalized.length < 2) return new Set(normalized ? [normalized] : []);
  return new Set(Array.from({ length: normalized.length - 1 }, (_, index) => normalized.slice(index, index + 2)));
}

function variantsFor(token: string) {
  const normalized = normalize(token);
  const variants = new Set(normalized ? [normalized] : []);
  const stem = normalized.replace(/(인가요|일까요|일까|은요|는요|나요|까요|으로|에서|에게|까지|부터|처럼|보다|하고|이랑|랑|은|는|이|가|을|를|에|와|과|도|로|만|의|할|한|하는|하다|해요|요|까|고)$/u, '');
  if (stem.length > 1) variants.add(stem);

  if (/(?:가져|가지|들고|휴대|탑승|들어|기내)/u.test(normalized)) variants.add('기내');
  if (/(?:부치|맡기|보내|위탁|짐)/u.test(normalized)) variants.add('위탁');
  if (/(?:무게|중량|킬로|kg)/u.test(normalized)) variants.add('무게');
  if (/(?:사이즈|치수|규격|크기)/u.test(normalized)) variants.add('크기');
  if (/(?:몇개|개수|수량)/u.test(normalized)) variants.add('개수');

  return [...variants].filter((value) => value.length > 1);
}

export function rankFaqs(query: string, faqs: Faq[]) {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return faqs.map((faq) => ({ faq, score: 0 }));

  const queryTokens = [...new Set(
    query.split(/[^\p{L}\p{N}]+/u).flatMap((token) => variantsFor(token)),
  )];
  const queryPairs = bigrams(normalizedQuery);

  return faqs
    .map((faq) => {
      const normalizedQuestion = normalize(faq.question);
      const normalizedAnswer = normalize(faq.answer);
      const normalizedKeywords = faq.keywords.map(normalize);
      let score = 0;
      let matchedTokens = 0;

      for (const token of queryTokens) {
        let tokenScore = 0;
        if (normalizedQuestion.includes(token)) tokenScore = 6;
        else if (normalizedKeywords.some((keyword) => keyword.includes(token))) tokenScore = 5;
        else if (normalizedAnswer.includes(token)) tokenScore = 3;

        if (tokenScore > 0) matchedTokens += 1;
        score += tokenScore;
      }

      if (normalizedQuestion.includes(normalizedQuery)) score += 8;
      else if (normalizedAnswer.includes(normalizedQuery)) score += 4;
      else if (normalizedKeywords.some((keyword) => keyword.includes(normalizedQuery))) score += 5;

      const searchablePairs = new Set([
        ...bigrams(faq.question),
        ...bigrams(faq.answer),
        ...faq.keywords.flatMap((keyword) => [...bigrams(keyword)]),
      ]);
      const overlap = [...queryPairs].filter((pair) => searchablePairs.has(pair)).length;
      score += queryPairs.size ? (overlap / queryPairs.size) * 2 : 0;

      return { faq, score, matchedTokens };
    })
    .filter((item) => item.matchedTokens > 0 && item.score >= 4)
    .sort((a, b) => b.score - a.score)
    .map(({ faq, score }) => ({ faq, score }));
}
