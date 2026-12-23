#!/usr/bin/env node
import { slugify, slugifyFilename } from "./slugify.js";
import type { SlugifyOptions } from "./types.js";

declare const process: {
  argv: string[];
  stdin: { isTTY?: boolean };
  exitCode?: number;
};

declare const console: {
  log: (...args: unknown[]) => void;
};

function printHelp(): void {
  console.log(`turkce-slug - Türkçe karakter destekli URL slug üretici

Kullanım:
  turkce-slug [seçenekler] <metin...>
  echo "İstanbul & İzmir" | turkce-slug --expand-symbols

Seçenekler:
  -s, --separator <str>   Kelime ayırıcısı (varsayılan: "-")
  -m, --max-length <num>  Maksimum karakter uzunluğu
  --no-lowercase          Büyük/küçük harfi koru
  --no-numbers            Rakamları kaldır
  --expand-symbols        &, %, +, ₺, $, € gibi sembolleri Türkçe kelimeye çevir
  --decamelize            camelCase / PascalCase sınırlarını böl
  --stop-words            Türkçe etkisiz kelimeleri (ve, ile, için vb.) çıkar
  --filename              Dosya uzantısını koruyarak dosya adı slug'ı üret
  -h, --help              Bu yardımı göster`);
}

async function run(): Promise<void> {
  const args = process.argv.slice(2);
  const options: SlugifyOptions = {};
  let isFilename = false;
  const textParts: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "-h" || arg === "--help") {
      printHelp();
      return;
    } else if (arg === "-s" || arg === "--separator") {
      options.separator = args[++i];
    } else if (arg === "-m" || arg === "--max-length") {
      const parsed = Number(args[++i]);
      if (!Number.isNaN(parsed)) options.maxLength = parsed;
    } else if (arg === "--no-lowercase") {
      options.lowercase = false;
    } else if (arg === "--no-numbers") {
      options.preserveNumbers = false;
    } else if (arg === "--expand-symbols") {
      options.expandSymbols = true;
    } else if (arg === "--decamelize") {
      options.decamelize = true;
    } else if (arg === "--stop-words") {
      options.removeStopWords = true;
    } else if (arg === "--filename") {
      isFilename = true;
    } else if (arg !== undefined) {
      textParts.push(arg);
    }
  }

  let input = textParts.join(" ");
  if (!input && !process.stdin.isTTY) {
    const fs = await (Function('return import("node:fs")')() as Promise<{
      readFileSync: (fd: number, enc: string) => string;
    }>);
    input = fs.readFileSync(0, "utf8").trim();
  }

  if (!input) {
    printHelp();
    process.exitCode = 1;
    return;
  }

  const output = isFilename
    ? slugifyFilename(input, options)
    : slugify(input, options);
  console.log(output);
}

void run();
