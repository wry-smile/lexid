# LexID

可组合、易读的语义化标识符。

分类词库，可组合模板，密码学安全随机数。

```ts
import { lexid } from '@wry-smile/lexid'

lexid()
// silent-cloud-engine-a7k2m9
```

[English](README.md)

LexID 是适用于 Node.js 22+ 和现代浏览器的 TypeScript / JavaScript 库。它使用真实英文词汇生成资源 ID、容器和服务名称、工作空间 URL 标识及测试数据，第三方运行时依赖为零。

Node.js 和支持 ES2022 的浏览器使用相同的 ESM 入口。浏览器项目可以通过打包器或导入映射解析包名。两个平台都使用 `crypto.getRandomValues()`，普通 HTTP 页面也可使用。若运行环境缺少该安全随机源，生成时会抛出明确错误。

## 安装

库发布到 npm 后，可运行 `pnpm add @wry-smile/lexid` 或 `npm install @wry-smile/lexid`。本地开发时，可先构建，再安装 `pnpm pack` 生成的压缩包。

## CommonJS

使用 `require` 加载 CommonJS 构建。

```cjs
const { lexid } = require('@wry-smile/lexid')
```

## 默认生成与语义模板

`lexid()` 从 39 套默认模板中等概率选择一套，生成四段或五段标识符。最后一段为六位小写字母数字后缀。默认用 `-` 连接，总长度上限为 63 个字符，符合普通 DNS 标签格式。

```ts
import { isLexid, lexid, lexids } from '@wry-smile/lexid'
import { threeWordPatterns, pickPattern } from '@wry-smile/lexid/patterns'

const id = lexid({ segments: pickPattern(threeWordPatterns) })
isLexid(id) // true
const names = lexids(20)
```

`threeWordPatterns` 和 `fourWordPatterns` 分别提供三个和四个单词段。启用后缀时，总段数加一。`defaultPatterns` 包含两组默认模板。自定义模板是有序词库数组，`pickPattern` 会跳过空模板和包含空词库的模板。

用普通数组定义自己的模板集合。

```ts
import {
  adjectives,
  animals,
  colors,
  domains,
  lexid,
  pickPattern,
  technologies,
} from '@wry-smile/lexid'

const patterns = [
  [adjectives, technologies, domains],
  [adjectives, colors, animals],
]
lexid({ segments: pickPattern(patterns) })
```

## 组合词库与自定义规则

从根入口或 `@wry-smile/lexid/dictionaries` 导入 28 个[内置词库](skills/lexid/references/dictionaries.md)。可以用 `filter` 根据字符位置或长度筛选，用展开运算符合并词库，也可以直接传入自己的数组。`segments[i]` 是第 `i + 1` 段的候选词库，每段独立抽词。词库至少包含一个单词。单元素数组可固定一段，启用后缀时，总段数等于词库数加一。

```ts
import { adjectives, domains, isLexid, lexid, technologies } from '@wry-smile/lexid'

const id = lexid({
  segments: [
    adjectives.filter((word) => word.startsWith('s')),
    [...technologies, 'iot'],
    domains.filter((word) => word.length <= 8),
    ['prime'],
  ],
  separator: '_',
  maxLength: 63,
  suffix: ({ words, random }) => words[0].charAt(0) + random.alphanumeric(7),
})

isLexid(id, { separator: '_' }) // true
```

保留内置语义模板时，可以先对模板集合 `map`，逐段 `filter` 候选词，再调用 `pickPattern`。例如给 `fourWordPatterns` 的四个单词段分别设置长度上限。后缀独立配置。参见[逐段筛选内置模板](skills/lexid/references/customization.md#filter-built-in-templates-by-position)。

连接符支持 `-`、`_`、`.` 和 `~`。单词段只允许小写 ASCII 字母，后缀回调须同步返回小写 ASCII 字母数字。结果超长会抛出错误。若所有结果都必须满足上限，请提前限制每段单词和后缀长度。

`isLexid` 校验结构和长度。使用自定义格式时，请传入与生成时相同的连接符和上限。[API 参考](skills/lexid/references/api.md)列出了导出类型、默认值和错误行为。

## 单词段怎么排列

想让名字读起来像英文短语，可以先放修饰词或背景词，最后放要描述的对象。如果主要在列表里查找或排序，就把最常用的筛选字段放在第一段，比如环境或服务名。

| 用途         | 词库顺序                                  | 示例                   |
| ------------ | ----------------------------------------- | ---------------------- |
| 易读的资源名 | `adjectives` → `technologies` → `domains` | `silent-cloud-engine`  |
| 自然风格     | `colors` → `nature` → `animals`           | `silver-forest-wolf`   |
| 按环境归类   | `['staging']` → `domains` → `modifiers`   | `staging-worker-prime` |

```ts
import { domains, lexid, modifiers } from '@wry-smile/lexid'

lexid({
  segments: [['staging'], domains.filter((word) => word.length <= 6), modifiers],
  suffix: false,
})
```

## 省略后缀

设置 `suffix: false` 可只生成单词段。校验这类名称时，传入 `hasSuffix: false`。

```ts
import { isLexid, lexid } from '@wry-smile/lexid'

const id = lexid({ segments: [['cloud'], ['engine']], suffix: false })
// cloud-engine
isLexid(id, { hasSuffix: false }) // true
```

## 独立随机工具

```ts
import { random } from '@wry-smile/lexid/random'

random.int(100)
random.pick(['cloud', 'mesh'])
random.alphanumeric(8)
random.string('23456789abcdef', 8)
```

`random` 还提供 `numeric`、`alphabetic` 和 `hexadecimal`。随机工具和词库子入口可独立加载。支持 Tree Shaking 的打包器可以移除未使用的导出，默认生成仍依赖默认模板引用的所有词库。

## Agent 集成 Skill

[集成 Skill](skills/lexid/SKILL.md)为编码 Agent 提供安装、API 选择和 TypeScript 集成示例。Skill 提交到 GitHub 仓库后，可通过 [Skills 安装工具](https://github.com/vercel-labs/skills)安装。

```bash
pnpm dlx skills add wry-smile/lexid --skill lexid
```

使用本地检出时，在应用项目中运行 `pnpm dlx skills add /path/to/lexid --skill lexid`。当前 Skills 安装工具需要 Node.js 22.20 或更高版本。应用项目中的 LexID 依赖需要独立安装。

## 唯一性与安全

把生成结果视作公开名称。凭证和敏感信息应独立存储，资源权限应独立校验。业务需要唯一标识时，使用数据库 UNIQUE 约束，并在标识冲突时有界重试。自定义后缀的随机安全性取决于回调实现。

## 开发与贡献

使用 Node.js 22+ 和 `package.json` 指定的 pnpm 版本。

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm pack
pnpm test:package ./wry-smile-lexid-0.1.0.tgz
```

运行 `pnpm format` 可用 Oxfmt 格式化代码。

维护词库时保持排序、去重和不可变。修改公共契约时同步更新测试和 Skill 示例。

## 发布

在工作区干净且与远端同步后，运行 `pnpm release:publish`。命令会执行检查和构建，并把当前版本作为公开 scoped 包发布到 npm。附加 `--dry-run` 可预览发布。后续版本先运行 `pnpm release`，通过 Bumpp 选择版本，并在本地创建版本提交和标签。

## 许可证

[MIT](LICENSE)
