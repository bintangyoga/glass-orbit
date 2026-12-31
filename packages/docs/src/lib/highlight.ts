/** Editor colours for the code blocks of this site: a small tokenizer instead of a highlighter package. */

/** keyword, tag or type, attribute or key, string, number or constant, function, comment, punctuation; "" is plain. */
export type TokenKind = "k" | "t" | "a" | "s" | "n" | "f" | "c" | "p" | "";
export type Token = [kind: TokenKind, text: string];
type Lang = "tsx" | "html" | "css" | "shell" | "tree" | "text";

const KEYWORDS = new Set(
  ("import export default const let var function return if else for while do switch case break continue new typeof instanceof in of " +
    "await async try catch finally throw class extends implements interface enum void delete yield this super").split(" "),
);
const CONSTANTS = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);
const VOID_TAGS = new Set(["meta", "link", "input", "img", "br", "hr"]);

/** Collects tokens and joins neighbours of the same kind. `last` is the last text that is not blank or a comment. */
class Tokens {
  list: Token[] = [];
  last = "";
  push(kind: TokenKind, text: string) {
    if (!text) return;
    if (kind !== "c" && text.trim()) this.last = text.trim();
    const prev = this.list[this.list.length - 1];
    if (prev && (prev[0] === kind || !text.trim())) prev[1] += text;
    else this.list.push([kind, text]);
  }
}

/** TSX, plain JavaScript, JSON and HTML: one reader, because JSX and expressions nest in each other. */
function readScript(code: string, out: Tokens, html: boolean) {
  let i = 0;

  const take = (kind: TokenKind, pattern: RegExp) => {
    pattern.lastIndex = i;
    const match = pattern.exec(code);
    if (!match || !match[0]) return false;
    out.push(kind, match[0]);
    i += match[0].length;
    return true;
  };
  const comment = () => take("c", /\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*/y);
  const lineStart = () => !code.slice(code.lastIndexOf("\n", i - 1) + 1, i).trim();

  const template = () => {
    out.push("s", "`");
    i++;
    while (i < code.length) {
      if (take("s", /(?:\\[\s\S]|\$(?!\{)|[^`\\$])+/y)) continue;
      if (code[i] === "`") {
        out.push("s", "`");
        i++;
        return;
      }
      out.push("p", "${");
      i += 2;
      expression();
    }
  };

  /** Reads until the brace that closes this level, and that brace too. */
  const expression = () => {
    let depth = 0;
    while (i < code.length) {
      if (take("", /\s+/y) || comment()) continue;
      const char = code[i];
      const before = out.last;
      const startsEntry = before === "" || /[{,;]$/.test(before);

      if (char === '"' || char === "'") {
        const match = /(["'])(?:\\.|(?!\1)[^\\\n])*\1?/y;
        match.lastIndex = i;
        const text = match.exec(code)![0];
        const isKey = startsEntry && /^\s*:/.test(code.slice(i + text.length));
        out.push(isKey ? "a" : "s", text);
        i += text.length;
      } else if (char === "`") {
        template();
      } else if (char === "<" && /^<[A-Za-z>!]/.test(code.slice(i)) && (lineStart() || !/[\w)\]]$/.test(before) || KEYWORDS.has(before))) {
        element();
      } else if (char === "/" && (before === "" || /[(,=:[!&|?{;]$/.test(before)) && take("s", /\/(?:\\.|\[[^\]\n]*\]|[^/\n\\])+\/[a-z]*/y)) {
        continue;
      } else if (/[A-Za-z_$]/.test(char)) {
        const word = /[\w$]+/y;
        word.lastIndex = i;
        const text = word.exec(code)![0];
        const rest = code.slice(i + text.length);
        i += text.length;
        out.push(wordKind(text, before, rest, startsEntry), text);
      } else if (!take("n", /\d[\w.]*%?/y)) {
        if (char === "{") depth++;
        if (char === "}" && depth-- === 0) {
          out.push("p", char);
          i++;
          return;
        }
        out.push("p", char);
        i++;
      }
    }
  };

  const element = () => {
    if (take("c", /<!--[\s\S]*?(?:-->|$)/y) || take("k", /<![^>]*>/y)) return;
    out.push("p", "<");
    i++;
    const name = /^[\w.-]*/.exec(code.slice(i))![0];
    take("t", /[\w.-]+/y);
    while (i < code.length) {
      if (take("", /\s+/y) || comment() || take("a", /[\w:@-]+/y) || take("s", /"[^"]*"?|'[^']*'?/y)) continue;
      if (take("p", /\/>/y)) return;
      const char = code[i++];
      out.push("p", char);
      if (char === "{") expression();
      if (char === ">") break;
    }
    if (html && VOID_TAGS.has(name)) return;
    while (i < code.length) {
      if (take("p", /<\//y)) {
        take("t", /[\w.-]+/y);
        take("p", />/y);
        return;
      }
      if (/^<[A-Za-z>!]/.test(code.slice(i))) element();
      else if (code[i] === "{") {
        out.push("p", "{");
        i++;
        expression();
      } else if (!((lineStart() || /\s{2}$/.test(code.slice(Math.max(0, i - 2), i))) && comment()) && !take("", /\s+|(?:(?!\s{2})[^<{\n])+/y)) {
        out.push("", code[i++]);
      }
    }
  };

  while (i < code.length) expression();
}

function wordKind(word: string, before: string, rest: string, startsEntry: boolean): TokenKind {
  const call = /^\s?\(/.test(rest);
  if (/(?:^|[^.])\.$/.test(before)) return call ? "f" : "";
  if (startsEntry && /^\??:/.test(rest)) return "a";
  if (KEYWORDS.has(word)) return "k";
  if (CONSTANTS.has(word)) return "n";
  if (word === "from" && /^\s*["']/.test(rest)) return "k";
  if (word === "type" && /^ [A-Za-z{]/.test(rest)) return "k";
  if (word === "as" && /[\w)\]*]$/.test(before) && /^ \w/.test(rest)) return "k";
  if (/^[A-Z]/.test(word)) return "t";
  return call ? "f" : "";
}

function readCss(code: string, out: Tokens) {
  const parts =
    /(\/\*[\s\S]*?(?:\*\/|$))|("[^"\n]*"?|'[^'\n]*'?)|(@[\w-]+)|(--[\w-]+)|(#[\da-f]{3,8}\b|-?(?:\d*\.)?\d+(?:%|[a-z]+)?)|([a-z-]+(?=\())|([.\w-]+)|(\s+)|([\s\S])/giy;
  let head = true; // Before the colon of a declaration, or in a selector.
  for (const m of code.matchAll(parts)) {
    const text = m[0];
    const rest = code.slice(m.index + text.length);
    if (m[1]) out.push("c", text);
    else if (m[2]) out.push("s", text);
    else if (m[3]) out.push("k", text);
    else if (m[8]) out.push("", text);
    else if (/[{};]/.test(text)) {
      out.push("p", text);
      head = true;
    } else {
      const selector = head && /^[^;{}]*\{/.test(rest);
      if (selector && !m[9]) out.push("t", text);
      else if (selector && text === ":") out.push("t", text);
      else if (m[4] || (head && m[7])) out.push("a", text);
      else if (m[5]) out.push("n", text);
      else if (m[6]) out.push("f", text);
      else out.push(m[9] ? "p" : "", text);
      if (text === ":" && !selector) head = false;
    }
  }
}

function readShell(code: string, out: Tokens) {
  for (const line of code.split(/(?<=\n)/)) {
    if (/^\s*#/.test(line)) {
      out.push("c", line);
      continue;
    }
    line.split(/(\s+)/).forEach((word, n) => out.push(!word.trim() ? "" : n === 0 ? "f" : word.startsWith("-") ? "a" : "s", word));
  }
}

/** A folder tree: only the notes after # get a colour. */
function readTree(code: string, out: Tokens) {
  code.split(/(#[^\n]*)/).forEach((text, n) => out.push(n % 2 ? "c" : "", text));
}

const SHELL = /^(?:npx|npm|pnpm|yarn|bunx?|cd) /;

/** The language of a snippet, from its first line that is not a comment. */
function detect(code: string): Lang {
  if (/^\s*<!doctype|^\s*<meta /i.test(code)) return "html";
  if (code.includes("├──")) return "tree";
  const start = code.replace(/^(?:\s+|\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*\n)+/, "");
  if (SHELL.test(start)) return "shell";
  if (/^@(?:import|media|tailwind) |^(?:[.:*]|(?:html|body)\b)[^<]*\{/.test(start)) return "css";
  return /[<>{}()=;"'`]/.test(code) ? "tsx" : "text";
}

/** Splits a snippet into tokens. Joined together, their text is always exactly the snippet. */
export function highlight(code: string): Token[] {
  // A snippet can mix languages between blank lines, such as CSS and then JSX.
  const parts: { lang: Lang; code: string }[] = [];
  for (const block of code.split(/(?<=\n)(?=\n*[^\s])(?<=\n\s*\n)/)) {
    const prev = parts[parts.length - 1];
    const found = detect(block);
    const lang = prev && !(prev.lang === "css" || found === "shell" || prev.lang === "shell") ? prev.lang : found;
    if (prev && prev.lang === lang) prev.code += block;
    else parts.push({ lang, code: block });
  }

  const out = new Tokens();
  for (const part of parts) {
    out.last = "";
    if (part.lang === "css") readCss(part.code, out);
    else if (part.lang === "shell") readShell(part.code, out);
    else if (part.lang === "tree") readTree(part.code, out);
    else if (part.lang === "text") out.push("", part.code);
    else readScript(part.code, out, part.lang === "html");
  }
  return out.list;
}
