// Run against a generated YAML Embedded Languages grammar and the VS Code installation.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import textmate from "vscode-textmate";
import oniguruma from "vscode-oniguruma";

const extension = process.argv[2];
const builtins = process.argv[3] || "/usr/share/code/resources/app/extensions";
const grammars = new Map();

function register(filename) {
  const grammar = textmate.parseRawGrammar(
    fs.readFileSync(filename, "utf8"),
    filename,
  );
  grammars.set(grammar.scopeName, grammar);
  return grammar;
}

async function main() {
  await oniguruma.loadWASM(
    fs.readFileSync(
      new URL(import.meta.resolve("vscode-oniguruma/release/onig.wasm")),
    ),
  );
  for (const folder of [
    "yaml",
    "javascript",
    "python",
    "json",
    "sql",
    "shellscript",
    "typescript-basics",
  ]) {
    const directory = path.join(builtins, folder, "syntaxes");
    for (const name of fs.readdirSync(directory)) {
      if (name.endsWith(".json")) register(path.join(directory, name));
    }
  }

  const injection = register(
    path.join(extension, "syntaxes/source.yaml.injection.tmLanguage.json"),
  );
  const registry = new textmate.Registry({
    onigLib: Promise.resolve(oniguruma),
    loadGrammar: async (scope) => grammars.get(scope) || null,
    getInjections: (scope) =>
      scope === "source.yaml" ? [injection.scopeName] : [],
  });
  const grammar = await registry.loadGrammar("source.yaml");

  function tokenize(source) {
    let state = textmate.INITIAL;
    return source.split("\n").map((line) => {
      const result = grammar.tokenizeLine(line, state);
      state = result.ruleStack;
      const scopes = result.tokens.flatMap((token) => token.scopes);
      return scopes;
    });
  }

  const prefix = "meta.embedded.inline.";
  const cases = [
    ["JavaScript", "const text = 'Hello';", "storage.type.js"],
    ["Python", "def greet(): pass", "storage.type.function.python"],
    ["SQL", "SELECT 1", "keyword.other.DML.sql"],
    ["JSON", '{"key": 1}', "punctuation.definition.dictionary.begin.json"],
    ["TypeScript", "const size: number = 2;", "storage.type.ts"],
    ["shell", 'echo "$HOME"', "variable.other.normal.shell"],
  ];

  for (const [language, source, token] of cases) {
    const scope = prefix + language.toLowerCase();
    for (const header of [
      "    # language=" + language + "\n    code: |-",
      "    #language=" + language + "\n    code: >-",
      "    code: |+ # language=" + language,
      "    code: | # " + language,
    ]) {
      const lines = tokenize(
        "items:\n  example:\n" +
          header +
          "\n      " +
          source +
          "\n\n      " +
          source +
          "\n    enabled: true\n    plain: |\n      another",
      );
      for (const scopes of [lines.at(-6), lines.at(-4)]) {
        assert(scopes.includes(scope), header + " missing " + scope);
        assert(
          scopes.includes(token),
          header + " missing " + token + " in " + scopes.join(","),
        );
      }
      for (const scopes of lines.slice(-3)) {
        assert(
          !scopes.some(
            (scope) =>
              scope.startsWith(prefix) || scope.startsWith("invalid.illegal"),
          ),
          header + " leaked",
        );
      }
    }
  }

  for (const marker of [
    "# language=unknown",
    "# language=JavaScript\n  enabled: true",
    "# note",
  ]) {
    const lines = tokenize(
      "example:\n  " + marker + "\n  code: |\n    const x = 42;",
    );
    assert(!lines.at(-1).some((scope) => scope.startsWith(prefix)), marker);
  }

  registry.dispose();
  console.log(
    "Passed 24 language and marker combinations plus 3 negative controls.",
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
