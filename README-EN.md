# AKIGF · Arknights Interchangeable GachaLog Format Standards

[简体中文](README.md) · **English**

**AKIGF** is a community-led open standard for exchanging headhunting and Arsenal Issue records between apps for *Arknights* and *Arknights: Endfield*. This repository contains the specification, JSON Schema, examples and the source code of the official website, [akigf.org](https://akigf.org/).

## Documentation

| Document | Contents |
|---|---|
| [User guide](docs/en/README.md) | Why we developed AKIGF, the format at a glance and recommended practices |
| [Specification](docs/en/akigf-v1.0.md) | AKIGF v1.0 draft, open for public comment |
| [Appendix A](docs/en/appendix-a.md) | Official APIs and known values |
| [Contributing](docs/en/CONTRIBUTING.md) | Giving feedback, proposing changes, submitting samples, listing an app and registering a public key |
| [Signing authorization](docs/en/signing.md) | Application, review and management for online services (interim) |
| [JSON Schema](schema/akigf-v1.0.schema.json) | Structure of AKIGF v1.0 files |
| [Complete example](examples/akigf-v1.0-example.json) | An AKIGF v1.0 file with records from both games |

The documents in `docs/` also serve as the guide, standard and contributing pages on the website, which is updated automatically once changes are merged. The other pages and the site code are in `website/`.

## Local preview

### First-time setup

Install Node.js 24, the version used for automated builds. Clone this repository and install the dependencies in `website/`.

```sh
git clone https://github.com/AKIGF/AKIGF.git
cd AKIGF/website
npm ci
```

### Running and building the site

Run these commands from `website/`.

- `npm run dev` starts the local site at `http://localhost:5173/` by default.
- `npm run build` builds the static site in `website/.vitepress/dist/`.
- `npm run preview` serves the built site at `http://localhost:4173/` by default.

## Listing an app

> [!IMPORTANT]
> For each game an app claims to support through AKIGF, it must provide **both import and export** of AKIGF files.
>
> The app’s interface must state that it supports AKIGF and include a link to [akigf.org](https://akigf.org/).

### 1. Add your app’s details

Add matching Chinese and English entries to `apps.list` at the top of [`website/zh/apps.md`](website/zh/apps.md) and [`website/en/apps.md`](website/en/apps.md), respectively.

If the list is empty, replace the entire `list: []` line with the example below. Keep the indentation and replace the sample values with your app’s details. If the list already contains other apps, append only the entry starting with `- name` under `list`.

```yaml
  list:
    - name: Example App
      about: Windows, macOS
      formats: ["AKIGF v1.0"]
      games: [arknights, endfield]
      link: https://example.org/
```

All fields below except `icon` are required.

| Field | Description |
|---|---|
| `name` | App name |
| `about` | A brief description. You can list just the platforms, such as “Windows, macOS” or “Web” |
| `formats` | Supported format versions, such as `AKIGF v1.0`, listed from newest to oldest |
| `games` | Games for which the app can import and export files. Use `arknights` for *Arknights* and `endfield` for *Arknights: Endfield* |
| `link` | URL of the app’s website or code repository |
| `icon` | URL of a square image, such as `https://example.org/icon.png`. You can also save the image as `website/public/icons/filename` and enter `/icons/filename`. Without an icon, the site displays the first character of the app’s name |

Maintainers set `provider` after verifying the app’s relationship with a signing service. The app list displays `Signed` automatically. Adding it manually to `formats` causes the build to fail.

### 2. Check the listing

Start the local site and check the Chinese entry at `/apps` and the English entry at `/en/apps`. Before submitting, you can also check an exported file on the website’s [File validation](https://www.akigf.org/en/guide/validate) page.

### 3. Submit a pull request

Push your changes to your fork, then open a pull request against the `main` branch of this repository. For details on what maintainers check, see [Listing an app](docs/en/CONTRIBUTING.md#listing-an-app) in the contributing guide.

You can attach a file exported from your app to the pull request for maintainers to check. Anonymize real data first by replacing `uid`, `roleId` and other account details with fictional values.

## Licensing

- The documentation is licensed under [CC BY 4.0](LICENSE-DOCS).
- The JSON Schema, examples and code are licensed under the [MIT License](LICENSE).
