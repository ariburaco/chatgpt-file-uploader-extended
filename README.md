<div align="center">
<img src="public/icon-128.png" alt="logo"/>
<h1> ChatGPT File Uploader Extended</h1>  
<h2>Chrome Extension Boilerplate with<br/>React + Vite + TypeScript <h2>

![](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)
![](https://img.shields.io/badge/Typescript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![](https://badges.aleen42.com/src/vitejs.svg)

<img src="https://hits.seeyoufarm.com/api/count/incr/badge.svg?url=https://github.com/Jonghakseo/chrome-extension-boilerplate-react-viteFactions&count_bg=%23#222222&title_bg=%23#454545&title=😀&edge_flat=true" alt="hits"/>


[![Buy me a coffee](https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee&emoji=&slug=aliburakozden&button_colour=FFDD00&font_colour=000000&font_family=Cookie&outline_colour=000000&coffee_colour=ffffff)](https://www.buymeacoffee.com/aliburakozden)

</div>


> **This project lives on as [AI Chat Utilities](https://aichatutilities.com/?utm_source=github&utm_medium=readme).**
> It still sends big files in parts, and adds folders, search, export, prompts and bulk delete for ChatGPT, Claude, Gemini and Grok.
> [Add it to Chrome from the Chrome Web Store](https://chromewebstore.google.com/detail/knlkgeejhbklfnkbjhnmjbcabeokphpn).
> This repository holds the older open source version, for ChatGPT only.

# About the Extension

This is a Chrome extension developed using React, TypeScript, and Vite. The extension allows users to upload and process various file types through a chatbot-like conversation system.

### Features

- Upload and process different file types such as TXT, JS, PY, HTML, CSS, JSON, CSV, MD, TS, TSX, JSX, PDF, DOCX, XLS, XLSX and ZIP.

- Automatic extraction of text content from PDF, Word, Excel and ZIP files.

- Chunked processing of large files to fit the chat message limit.

- Configurable chunk size and overlap.

- Works on chatgpt.com (and the old chat.openai.com address).

### Install from source

```sh
git clone https://github.com/ariburaco/chatgpt-file-uploader-extended
cd chatgpt-file-uploader-extended
pnpm install   # the lockfile needs pnpm 8: npx pnpm@8 install
pnpm run build
```

Then open `chrome://extensions`, turn on "Developer mode", click "Load unpacked" and select the `dist` folder.

### Tests

```sh
pnpm test   # runs bun test on the file type, splitting and spreadsheet helpers
```

### Usage

- Open chatgpt.com. The settings and upload buttons appear above the message box.
- Click the green upload button and pick a file, or drop a file on it.
- The file is split into parts of the chunk size and sent one by one. The extension waits for ChatGPT to finish each answer before it sends the next part.
- Press the red stop button to stop in the middle.

### Configuration

Open the settings (gear button) to change:

- Chunk size: characters per part. The default is 10,000.
- Overlap size: characters repeated between two parts, so a sentence is not cut in half.
- The prompts sent with the first, middle and last parts.
- Which files to skip inside ZIP files.

### Supported file types

- Text and code: TXT, JS, TS, TSX, JSX, PY, HTML, CSS, JSON, CSV, MD, XML, YAML and other plain text files
- PDF
- DOCX (Word). The old DOC format is not supported.
- XLS, XLSX (Excel), sent as CSV per sheet
- ZIP, with every supported file inside it

# About the Boilerplate

Bootstrapped with [chrome-extension-boilerplate-react-vite](https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite)

## Table of Contents

- [Intro](#intro)
- [Features](#features)
- [Installation](#installation)
  - [Procedures](#procedures)
- [Screenshots](#screenshots)
  - [NewTab](#newtab)
  - [Popup](#popup)
- [Documents](#documents)

## Intro <a name="intro"></a>

This boilerplate is made for creating chrome extensions using React and Typescript.

> The focus was on improving the build speed and development experience with Vite.

## Features <a name="features"></a>

- [React 18](https://reactjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Jest](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Vite](https://vitejs.dev/)
- [SASS](https://sass-lang.com/)
- [ESLint](https://eslint.org/)
- [Prettier](https://prettier.io/)
- [Chrome Extension Manifest Version 3](https://developer.chrome.com/docs/extensions/mv3/intro/)
- HMR(incomplete)
  - [Refresh PR](https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite/pull/25)

## Installation <a name="installation"></a>

### Procedures <a name="procedures"></a>

1. Clone this repository.
2. Change `name` and `description` in package.json => **Auto synchronize with manifest**
3. Run `pnpm install` or `npm i` (check your node version >= 16)
4. Run `pnpm dev` or `npm run dev`
5. Load Extension on Chrome
   1. Open - Chrome browser
   2. Access - chrome://extensions
   3. Check - Developer mode
   4. Find - Load unpacked extension
   5. Select - `dist` folder in this project (after dev or build)
6. If you want to build in production, Just run `pnpm build` or `npm run build`.

## Thanks To

| [Jetbrains](https://jb.gg/OpenSourceSupport)                                                                                               | [Jackson Hong](https://www.linkedin.com/in/j-acks0n/)                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| <img width="100" src="https://resources.jetbrains.com/storage/products/company/brand/logos/jb_beam.png" alt="JetBrains Logo (Main) logo."> | <img width="100" src='https://avatars.githubusercontent.com/u/23139754?v=4' alt='Jackson Hong'/> |

---

[Jonghakseo](https://nookpi.tistory.com/)
