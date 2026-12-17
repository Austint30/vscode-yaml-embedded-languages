import packageJson from "@package";
import { Languages } from "./constants";
import { Writable } from "./writable";

export class InjectionGrammar extends Writable {
  embeddedScopeNamePrefix = "meta.embedded.inline";
  scopeName;
  injectionScopeName;
  languages;

  constructor(injectionScopeName: string, languages: Languages) {
    super(`./syntaxes/${injectionScopeName}.injection.tmLanguage.json`);
    this.scopeName = `${injectionScopeName}.injection`;
    this.injectionScopeName = injectionScopeName;
    this.languages = languages;
  }

  #getPatterns() {
    const entries = Object.entries(this.languages);
    const patterns = [
      {
        begin: `#\\s*${packageJson.name}\\s*$`,
        beginCaptures: {
          0: { name: "entity.name.type.yaml" },
        },
        patterns: [{ include: this.injectionScopeName }],
      },
      {
        // AppSync resolver keys identify VTL even when YAML attached a
        // preceding comment to the previous scalar. Honor inline overrides.
        begin: String.raw`(?<=^( *)(?:Request|Response)MappingTemplate:[ \t]+)(?:!Sub(?:[ \t]+[|>][-+]?)?|[|>][-+]?)[ \t]*$`,
        beginCaptures: {
          0: { name: "keyword.control.flow.block-scalar.yaml" },
        },
        while: String.raw`(?<=^ *)(?=\s*$)|(?<=^\1)(?! +-[ \t]++(?![|>]))(?= +)`,
        contentName: `${this.embeddedScopeNamePrefix}.vtl`,
        patterns: [
          {
            match: String.raw`^\s*-[ \t]+[|>][-+]?[ \t]*$`,
            name: "keyword.control.flow.block-scalar.yaml",
          },
          {
            match: String.raw`^\s*#\s*language=.*$`,
            name: "comment.line.number-sign.yaml",
          },
          { include: this.languages.vtl.scopeName },
        ],
      },
      ...entries.map(([id, { scopeName, stripIndent }]) => ({
        begin: `#\\s*${packageJson.name}\\s*:\\s*${id}\\s*$`,
        beginCaptures: {
          0: { name: "entity.name.type.yaml" },
        },
        patterns: [
          {
            begin: `(?i)(?:(\\|)|(>))([1-9])?([-+])?(.*)\\s*$`,
            beginCaptures: {
              1: { name: "keyword.control.flow.block-scalar.literal.yaml" },
              2: { name: "keyword.control.flow.block-scalar.folded.yaml" },
              3: { name: "constant.numeric.indentation-indicator.yaml" },
              4: { name: "storage.modifier.chomping-indicator.yaml" },
              5: {
                patterns: [
                  { include: `${this.injectionScopeName}#comment` },
                  {
                    match: ".+",
                    name: "invalid.illegal.expected-comment-or-newline.yaml",
                  },
                ],
              },
            },
            end: "^(?=\\S)|(?!\\G)",
            patterns: [
              {
                begin: "(?>^|\\G)([ ]+)(?! )",
                end: "^(?!\\1|\\s*$)",
                while: stripIndent ? "^$|\\1" : undefined,
                name: `${this.embeddedScopeNamePrefix}.${id}`,
                patterns: [{ include: scopeName }],
              },
            ],
          },
          { include: this.injectionScopeName },
        ],
      })),
      ...entries.map(([id, { scopeName }]) => {
        // Match a mapping value or list item, optionally tagged (e.g. !Sub).
        const key = String.raw`(?:([\w.-]+)(:)|(-))`;
        const tag = String.raw`(![\w.-]+)`;
        const scalar = String.raw`[ \t]+(?:${tag}[ \t]+)?([|>][1-9]?[-+]?)[ \t]*$`;
        const header = String.raw`${key}${scalar}`;
        const taggedList = String.raw`([\w.-]+)(:)[ \t]+${tag}[ \t]*$`;
        const block = {
          begin: String.raw`\G( *)${header}`,
          beginCaptures: {
            2: { name: "entity.name.tag.yaml" },
            3: { name: "punctuation.separator.map.value.yaml" },
            4: { name: "punctuation.definition.block.sequence.item.yaml" },
            5: { name: "storage.type.tag-handle.yaml" },
            6: { name: "keyword.control.flow.block-scalar.yaml" },
          },
          end: String.raw`\G(?!\1 |\s*$)`,
          contentName: `${this.embeddedScopeNamePrefix}.${id}`,
          patterns: [{ include: scopeName }],
        };

        return {
          // The YAML grammar may already have consumed some indentation.
          begin: String.raw`(?i)(?<=^( *))#\s*language=(?:${id})\s*$`,
          beginCaptures: { 0: { name: "entity.name.type.yaml" } },
          while: String.raw`(?<=^ *)(?=\s*$| *(?<=^\1 )| *(?<=^\1)(?:${header}|${taggedList}))`,
          patterns: [
            block,
            {
              // A directive above a tagged sequence applies to its first scalar.
              begin: String.raw`\G( *)${taggedList}`,
              beginCaptures: {
                2: { name: "entity.name.tag.yaml" },
                3: { name: "punctuation.separator.map.value.yaml" },
                4: { name: "storage.type.tag-handle.yaml" },
              },
              end: String.raw`\G(?!\1 +-[ \t]+[|>])`,
              patterns: [block],
            },
          ],
        };
      }),
      ...entries.map(([id, { scopeName, stripIndent }]) => ({
        begin: `(?i)(?:(\\|)|(>))([1-9])?([-+])?\\s+(#\\s*(?:language=)?(?:${id})\\s*)$`,
        beginCaptures: {
          1: { name: "keyword.control.flow.block-scalar.literal.yaml" },
          2: { name: "keyword.control.flow.block-scalar.folded.yaml" },
          3: { name: "constant.numeric.indentation-indicator.yaml" },
          4: { name: "storage.modifier.chomping-indicator.yaml" },
          5: { name: "entity.name.type.yaml" },
        },
        end: "^(?=\\S)|(?!\\G)",
        patterns: [
          {
            begin: "(?>^|\\G)([ ]+)(?! )",
            end: "^(?!\\1|\\s*$)",
            while: stripIndent ? "^$|\\1" : undefined,
            name: `${this.embeddedScopeNamePrefix}.${id}`,
            patterns: [{ include: scopeName }],
          },
        ],
      })),
    ];
    return patterns;
  }

  valueOf() {
    return {
      scopeName: this.scopeName,
      injectionSelector: `L:${this.injectionScopeName} -comment -string`,
      patterns: this.#getPatterns(),
    };
  }
}
