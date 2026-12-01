# @done-coding/x

API功能拓展工具集，提供了一系列实用的功能扩展。

## 功能模块

### Promise功能拓展

基于原生Promise的功能扩展，提供重试、轮询、共享等实用功能。
[查看详情](./packages/promise/README.md)

## 开发

| 命令         | 作用                                                               |
| ------------ | ------------------------------------------------------------------ |
| `pnpm check` | 全量检查：lint + 构建全部包 + 跑全部包的测试（流水线里跑的就是它） |
| `pnpm lint`  | eslint、prettier 格式检查、ls-lint 文件命名检查                    |
| `pnpm test`  | 跑全部包的测试（单次运行，不进监听模式）                           |

推送到 master 与合并请求会由 `.github/workflows/check.yml` 自动跑 `pnpm check`。

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT
