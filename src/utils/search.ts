// A space goes before each word, so that a query only finds the start of a word: "ia" must not find "copia".
export function searchable(text: string): string {
  const plain = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

  return ` ${(plain.match(/[\p{L}\p{N}]+/gu) ?? []).join(" ")}`;
}

export function matches(text: string, query: string): boolean {
  return searchable(query)
    .trim()
    .split(" ")
    .every((word) => text.includes(` ${word}`));
}
