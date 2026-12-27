# AKIGF · 统一可交换寻访记录标准

**简体中文** · [English](README-EN.md)

**AKIGF**（Arknights Interchangeable GachaLog Format Standards）是社区发起的开放标准，供不同应用交换《明日方舟》和《明日方舟：终末地》的寻访与申领记录。本仓库收录标准文档、JSON Schema、示例和官网 [akigf.org](https://akigf.org/) 的源码。

## 文档

| 文档 | 内容 |
|---|---|
| [使用指南](docs/zh/README.md) | 初衷与目的、格式一览与推荐实践 |
| [标准正文](docs/zh/akigf-v1.0.md) | AKIGF v1.0 草案，正在征求意见 |
| [附录 A](docs/zh/appendix-a.md) | 官方接口与已知取值 |
| [参与方式](docs/zh/CONTRIBUTING.md) | 反馈意见、修改标准、提交样本、申请收录应用与登记公钥 |
| [签发资格](docs/zh/signing.md) | 在线服务的申请、审核与管理（暂行） |
| [JSON Schema](schema/akigf-v1.0.schema.json) | AKIGF v1.0 档案的结构定义 |
| [完整示例](examples/akigf-v1.0-example.json) | 包含两款游戏记录的 AKIGF v1.0 档案 |

`docs/` 中的文档同时用作官网的指南、标准和参与页面，修改合并后官网自动更新。其余页面与站点程序位于 `website/`。

## 本地预览

### 首次安装

请安装 Node.js 24，与自动构建所用版本一致。克隆本仓库后，进入 `website/` 安装依赖。

```sh
git clone https://github.com/AKIGF/AKIGF.git
cd AKIGF/website
npm ci
```

### 启动与构建

以下命令均在 `website/` 目录下运行。

- `npm run dev` 启动本地站点，默认地址为 `http://localhost:5173/`。
- `npm run build` 构建静态站点，输出目录为 `website/.vitepress/dist/`。
- `npm run preview` 预览构建结果，默认地址为 `http://localhost:4173/`。

## 申请收录应用

> [!IMPORTANT]
> 采用 AKIGF 的应用须为每款声明支持的游戏同时提供档案的**导入和导出**功能。
>
> 应用内须注明支持 AKIGF，并提供指向 [akigf.org](https://akigf.org/) 的链接。

### 1. 填写应用资料

在 [`website/zh/apps.md`](website/zh/apps.md) 和 [`website/en/apps.md`](website/en/apps.md) 开头的 `apps.list` 中分别填写中英文资料，两份内容须对应。

列表为空时，将 `list: []` 整行替换为以下示例，保留缩进并按应用实际情况修改各字段。已有其他应用时，只需在 `list` 下追加以 `- name` 开头的条目。

```yaml
  list:
    - name: 示例应用
      about: Windows、macOS
      formats: ["AKIGF v1.0"]
      games: [arknights, endfield]
      link: https://example.org/
```

除 `icon` 外，以下字段均须填写。

| 字段 | 说明 |
|---|---|
| `name` | 应用名称 |
| `about` | 简介，可只写运行平台，如「Windows、macOS」或「网页」 |
| `formats` | 支持的格式版本，如 `AKIGF v1.0`。多个版本按从新到旧的顺序排列 |
| `games` | 可导入和导出档案的游戏，取值为 `arknights`（明日方舟）、`endfield`（终末地） |
| `link` | 应用官网或代码仓库的地址 |
| `icon` | 正方形图标的链接，如 `https://example.org/icon.png`。也可将图标存为 `website/public/icons/文件名`，填写 `/icons/文件名`。未提供图标时显示应用名称的首字 |

应用与签发服务的关联审核通过后，由维护者填写 `provider`。应用列表自动标注 `Signed`，在 `formats` 中手动添加会导致构建失败。

### 2. 核对应用资料

启动本地站点后，分别在 `/apps` 和 `/en/apps` 核对中英文条目。提交前，可在官网的[格式校验页](https://www.akigf.org/guide/validate)检查应用导出的档案。

### 3. 提交申请

将修改推送至自己的 Fork，再向本仓库的 `main` 分支提交 Pull Request。维护者核对的内容见[《参与 AKIGF》中的「申请收录应用」](docs/zh/CONTRIBUTING.md#申请收录应用)。

可将应用导出的档案附在 Pull Request 中，供维护者核对。真实数据须先脱敏，将 `uid`、`roleId` 等账号信息替换为虚构值。

## 许可

- 文档采用 [CC BY 4.0](LICENSE-DOCS)。
- JSON Schema、示例与代码采用 [MIT](LICENSE)。
