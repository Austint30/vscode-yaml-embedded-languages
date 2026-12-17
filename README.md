# YAML Embedded Languages (JetBrains markers)

This MIT-licensed fork of [Harry Downing’s YAML Embedded Languages](https://github.com/harrydowning/vscode-yaml-embedded-languages) adds support for JetBrains language comments in YAML.

[Download the VSIX from GitHub](https://github.com/Austint30/vscode-yaml-embedded-languages/releases/download/v1.3.2/yaml-embedded-languages-1.3.2.vsix). In VS Code, run **Extensions: Install from VSIX...**, choose the download and reload the window. Disable the original extension if installed, since both register the same grammars.

## Features

Syntax highlighting within YAML block-scalars for [50+ built-in languages](#built-in-languages "Built-In Languages") and the ability to add highlighting for any other language with the [yaml-embedded-languages.include](#extension-settings "Extension Settings") configuration setting.

![Example yaml file showing syntax highlighting](https://raw.githubusercontent.com/harrydowning/vscode-yaml-embedded-languages/master/images/example.png)

### Usage

To highlight a single block, place a comment with the language identifier next to the block identifier.

```yaml
example: | # <language-identifier>
  highlighted
```

For a JetBrains-style language directive, put the comment immediately above a plain mapping key at the same indentation. Use a supported language identifier. Names are case-insensitive.

```yaml
example:
  # language=JavaScript
  code: |-
    const message = "Hello!";
  enabled: true
```

You can also use the inline form `code: |- # language=javascript`. Use this form if the YAML grammar treats the preceding line as a continuation of another value.

To highlight all blocks from a point onwards, place a comment with the extension name followed by the language identifier.

```yaml
# yaml-embedded-languages: <language-identifier>
example: |
  highlighted
```

To stop highlighting blocks place a comment with the extension name.

```yaml
# yaml-embedded-languages
example: |
  not highlighted
```

### GraphQL and Velocity templates

The extension includes lightweight GraphQL and Velocity Template Language (VTL) grammars for YAML. No extra extension is required. These grammars provide syntax highlighting only.

```yaml
example:
  # language=GraphQL
  schema: |-
    type Book { title: String! }
  # language=vtl
  template: !Sub
    - |-
      #set($title = "Example")
      $title
    - { label: value }
```

You can also put the directive directly above a list item such as `- |-`. AppSync `RequestMappingTemplate` and `ResponseMappingTemplate` block values default to VTL. Use an inline comment such as `ResponseMappingTemplate: | # language=json` to select another language.

### Built-In Languages

The following list shows all valid identifiers for the built-in languages:

| Language         | Identifier            |
| ---------------- | --------------------- |
| bat              | `bat`                 |
| bibtex           | `bibtex`              |
| c                | `c`                   |
| clojure          | `clojure`             |
| coffeescript     | `coffee`              |
| cpp              | `cpp`, `c++`          |
| csharp           | `csharp`, `c#`        |
| css              | `css`                 |
| cuda-cpp         | `cuda`                |
| dart             | `dart`                |
| diff             | `diff`                |
| dockercompose    | `dockercompose`       |
| dockerfile       | `dockerfile`          |
| fsharp           | `fsharp`, `f#`        |
| go               | `go`                  |
| GraphQL          | `graphql`             |
| groovy           | `groovy`              |
| handlebars       | `handlebars`          |
| hlsl             | `hlsl`                |
| html             | `html`                |
| ini              | `ini`                 |
| jade             | `jade`                |
| java             | `java`                |
| javascript       | `js`, `javascript`    |
| javascriptreact  | `jsx`                 |
| json             | `json`                |
| jsonc            | `jsonc`               |
| jsonl            | `jsonl`               |
| julia            | `julia`               |
| latex            | `latex`               |
| less             | `less`                |
| log              | `log`                 |
| lua              | `lua`                 |
| makefile         | `make`, `makefile`    |
| markdown         | `markdown`            |
| markdown-math    | `math`                |
| objective-c      | `objc`                |
| objective-cpp    | `objcpp`              |
| perl             | `perl`                |
| php              | `php`                 |
| pip-requirements | `pip`, `requirements` |
| powerfx\*        | `powerfx`             |
| powershell       | `powershell`          |
| properties       | `properties`          |
| python           | `py`, `python`        |
| r                | `r`                   |
| raku             | `raku`                |
| razor            | `razor`               |
| regex\*          | `regex`               |
| restructuredtext | `rst`                 |
| ruby             | `ruby`                |
| rust             | `rust`                |
| scss             | `scss`                |
| shaderlab        | `shaderlab`           |
| shellscript      | `shell`               |
| sql              | `sql`                 |
| swift            | `swift`               |
| tex              | `tex`                 |
| typescript       | `ts`, `typescript`    |
| typescriptreact  | `tsx`                 |
| vb               | `vb`                  |
| Velocity         | `vtl`                 |
| xml              | `xml`                 |
| xsl              | `xsl`                 |
| yaml             | `yaml`                |

\*_Not a valid VS Code language_

## Requirements

None

## Extension Settings

| Name                              | Description                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `yaml-embedded-languages.include` | An object where the key defines the language identifier with regex and the value specifies the language TextMate scope name. By default the language identifier will be used as the language name. To change this, the value can be specified as an object with properties including `name`, `scopeName` (required), and `stripIndent`. Hover over these in VS Code to find out more. |

## Known Issues

See [Issues](https://github.com/harrydowning/vscode-yaml-embedded-languages/issues)

## Contribution Notes

See [CONTRIBUTING](CONTRIBUTING.md)

## Release Notes

See [CHANGELOG](CHANGELOG.md)

## Testing language markers

Use Node.js 20.6 or newer. Run `npm install --prefix test`, then `npm --prefix test test -- /path/to/resources/app/extensions` with the bundled extensions directory from your VS Code installation. On Linux the path defaults to `/usr/share/code/resources/app/extensions`.
