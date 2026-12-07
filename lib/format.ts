const MONEY_FORMAT = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const COUNT_FORMAT = new Intl.NumberFormat("en-US");

const ORDINAL_RULES = new Intl.PluralRules("en-US", { type: "ordinal" });

const ORDINAL_SUFFIXES: Record<Intl.LDMLPluralRule, string> = {
  zero: "th",
  one: "st",
  two: "nd",
  few: "rd",
  many: "th",
  other: "th",
};


function formatCurrency(n: number) {
  return MONEY_FORMAT.format(n);
}


function formatDate(iso: string) {
  return DATE_FORMAT.format(new Date(iso));
}


function formatCount(n: number) {
  return COUNT_FORMAT.format(n);
}


function formatChips(n: number) {
  if (n > 0) {
    return `+${COUNT_FORMAT.format(n)}`;
  }

  return COUNT_FORMAT.format(n);
}


function plural(count: number, word: string): string {
  if (count === 1) {
    return `${count} ${word}`;
  }

  const ending = word.endsWith("s") ? "es" : "s";
  return `${count} ${word}${ending}`;
}


// 1st 2nd 3rd
function ordinal(n: number): string {
  const suffix = ORDINAL_SUFFIXES[ORDINAL_RULES.select(n)];
  return `${n}${suffix}`;
}

export {
  formatCurrency,
  formatDate,
  formatCount,
  formatChips,
  plural,
  ordinal,
};
