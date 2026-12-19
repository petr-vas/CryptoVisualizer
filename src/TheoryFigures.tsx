import katex from "katex";
import { useState } from "react";
import {
  ArrowRight,
  KeyRound,
  LockKeyhole,
  Unlock,
  FileText,
  Radio,
  Fingerprint,
  ShieldCheck,
  Hash,
  Grid3X3,
  Repeat2,
  Network,
  ScanLine,
  Lightbulb,
} from "lucide-react";
import "./theory.css";
export function Equation({ tex }: { tex: string }) {
  return (
    <div
      className="mathline"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString("\\displaystyle " + tex, {
          throwOnError: true,
        }),
      }}
    />
  );
}
const paths = [
  [
    "Алиса|M = 65|Алиса кодирует букву A числом 65.",
    "Открытый ключ|(17, 3233)|Алиса использует открытый ключ Боба. Возводит 65 в степень 17 и берёт остаток по модулю 3233.",
    "Канал|C = 2790|Наблюдатель видит шифротекст 2790 и открытый ключ.",
    "Боб|M′ = 65|Боб применяет закрытую экспоненту 2753 и восстанавливает число 65.",
  ],
  [
    "Параметры|p = 17, g = 3|Основание и модуль известны всем.",
    "Личные числа|a = 4, b = 6|Алиса хранит a, Боб хранит b. Эти числа остаются на устройствах.",
    "Обмен|13 ⇄ 15|Алиса отправляет 13, Боб отправляет 15.",
    "Общий секрет|K = 16|Алиса вычисляет 15⁴ mod 17, Боб вычисляет 13⁶ mod 17. Оба получают 16.",
  ],
  [
    "Данные|20 байт|Текст разбивается на один полный блок и остаток из четырёх байтов.",
    "AES-CTR|20 байт|AES шифрует счётчики. Маска объединяется с текстом через XOR.",
    "Метка|+16 байт|GCM добавляет код подлинности для проверки данных.",
    "Пакет|48 байт|Добавляем 12 байтов nonce к 20 байтам шифротекста и 16 байтам метки.",
  ],
  [
    "Строка abc|24 бита|Три символа в UTF-8 занимают три байта.",
    "Дополнение|512 бит|Добавляем единицу, 423 нуля и 64 бита длины.",
    "Сжатие|64 раунда|Блок меняет восемь слов внутреннего состояния.",
    "Отпечаток|256 бит|Объединяем восемь 32-битных слов в один хеш.",
  ],
  [
    "Буква|Z|Выбираем латинский алфавит из 26 букв.",
    "Индекс|25|Считаем от нуля, поэтому Z имеет номер 25.",
    "Сдвиг|25 + 3|Переходим на три позиции вперёд.",
    "Результат|2 → C|После полного оборота остаётся две позиции. Индекс 2 соответствует C.",
  ],
  [
    "Текст|ATT|У двух соседних букв T одинаковый индекс 19.",
    "Ключ|LEM|Первые три буквы ключа LEMON задают сдвиги 11, 4 и 12.",
    "Сумма|11, 23, 31|Складываем индексы текста и ключа попарно.",
    "Результат|LXF|Вместо 31 берём остаток 5. Две T переходят в разные буквы.",
  ],
  [
    "Базовая точка|G = (5, 1)|Работаем на учебной кривой по модулю 17.",
    "Открытые точки|4G, 6G|Участники независимо умножают G на свои числа.",
    "Обмен|A ⇄ B|Алиса получает 6G и умножает на 4. Боб получает 4G и умножает на 6.",
    "Совпадение|24G = (9, 16)|Первая координата общей точки равна 9.",
  ],
  [
    "Ключ|20 байтов|В примере RFC 4231 ключ дополняется нулями до 64 байтов.",
    "Внутри|72 байта|Соединяем 64 байта внутреннего ключа с восемью байтами сообщения.",
    "Снаружи|96 байтов|Соединяем 64 байта внешнего ключа с 32 байтами внутреннего хеша.",
    "Метка|32 байта|Получатель заново вычисляет HMAC и сравнивает метки.",
  ],
];
const icons = [
  [FileText, KeyRound, LockKeyhole, Unlock],
  [Grid3X3, KeyRound, Repeat2, ShieldCheck],
  [FileText, LockKeyhole, ShieldCheck, Radio],
  [FileText, Grid3X3, Repeat2, Fingerprint],
  [FileText, Hash, Repeat2, ScanLine],
  [FileText, KeyRound, Hash, LockKeyhole],
  [Network, Grid3X3, Repeat2, ShieldCheck],
  [KeyRound, Hash, Repeat2, Fingerprint],
];
export function Diagram({ i }: { i: number }) {
  const [selected, set] = useState(0);
  return (
    <figure className="diagram">
      <figcaption>
        Схема работы <small>Выберите этап</small>
      </figcaption>
      <div className="route">
        {paths[i].map((s, j) => {
          const [name, val] = s.split("|"),
            Icon = icons[i][j];
          return (
            <div key={s}>
              {j > 0 && <ArrowRight className="connector" />}
              <button aria-pressed={selected === j} onClick={() => set(j)}>
                <Icon />
                <span>{name}</span>
                <b>{val}</b>
              </button>
            </div>
          );
        })}
      </div>
      <div className="explain" aria-live="polite">
        <b>0{selected + 1}</b>
        {paths[i][selected].split("|")[2]}
      </div>
    </figure>
  );
}
const notes = [
  "Открытый ключ позволяет зашифровать число. Для чтения Боб использует свой закрытый ключ. Алиса должна проверить, чей открытый ключ она получила.",
  "По сети проходят p, g, A и B. Секрет K появляется у каждого участника в результате локального вычисления.",
  "Для каждого нового сообщения с тем же ключом нужен уникальный nonce. Получатель проверяет метку до выдачи текста.",
  "SHA-256 всегда выдаёт 32 байта. Для проверки файла нужен доверенный эталон, потому что хеш сам по себе не подтверждает отправителя.",
  "Сдвиг один для всех букв. Если вышли за край алфавита, продолжайте с начала.",
  "На каждой позиции сдвиг задаёт очередная буква ключа. Обе стороны должны одинаково считать позиции.",
  "Координаты точки нельзя просто умножить на число. Запись 4G означает два последовательных удвоения по правилам кривой.",
  "Метка подтверждает целостность сообщения при общем секретном ключе. Переданный вместе с ней текст остаётся читаемым.",
];
export function Focus({ i }: { i: number }) {
  return (
    <div className="takeaway">
      <Lightbulb />
      <div>
        <b>Главное</b>
        {notes[i]}
      </div>
    </div>
  );
}
function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="sheet" tabIndex={0}>
      <table>
        <thead>
          <tr>
            {head.map((h, n) => (
              <th key={n}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, j) => (
            <tr key={j}>
              {r.map((v, k) => (
                <td key={k}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
const keys = [
  [
    "p, q|Простые множители|61 и 53",
    "n|Модуль двух ключей|3233",
    "φ(n)|Функция Эйлера|3120",
    "e|Открытая экспонента|17",
    "d|Закрытая экспонента|2753",
  ],
  [
    "p, g|Общие параметры|17 и 3",
    "a, b|Личные показатели|4 и 6",
    "A, B|Открытые значения|13 и 15",
    "K|Общий секрет|16",
  ],
  [
    "AES-128|Длина ключа 128 бит|10 раундов",
    "AES-192|Длина ключа 192 бита|12 раундов",
    "AES-256|Длина ключа 256 бит|14 раундов",
  ],
  [
    "l|Длина входа|24 бита",
    "k|Число нулей|423",
    "W|Слова расписания|64 × 32 бита",
    "H|Отпечаток|256 бит",
  ],
  [
    "L|Длина алфавита|26",
    "k|Общий сдвиг|3",
    "Mᵢ|Исходный индекс Z|25",
    "Cᵢ|Индекс C|2",
  ],
  [
    "L|Длина алфавита|26",
    "r|Длина LEMON|5",
    "i|Позиция с нуля|0, 1, 2…",
    "k|Сдвиги|11, 4, 12, 14, 13",
  ],
  [
    "p|Модуль поля|17",
    "G|Базовая точка|(5, 1)",
    "A, B|Открытые точки|4G и 6G",
    "S|Координата x|9",
  ],
  [
    "K₀|Ключ после дополнения|64 байта",
    "ipad|Внутренняя маска|36 × 64 раза",
    "opad|Внешняя маска|5c × 64 раза",
    "D, T|Хеш и метка|По 32 байта",
  ],
];
export function Legend({ i }: { i: number }) {
  return (
    <Table
      head={["Обозначение", "Смысл", "В примере"]}
      rows={keys[i].map((r) => r.split("|"))}
    />
  );
}
const formulas: Record<string, string[]> = {
  "0.0": [
    "3120=183\\\\cdot17+9",
    "17=1\\\\cdot9+8",
    "9=1\\\\cdot8+1",
    "1=2\\\\cdot3120-367\\\\cdot17",
    "d=(-367)\\\\bmod3120=2753",
    "17\\\\cdot2753=15\\\\cdot3120+1",
  ],
  "0.1": [
    "65^2\\\\bmod3233=992",
    "992^2\\\\bmod3233=1232",
    "1232^2\\\\bmod3233=1547",
    "1547^2\\\\bmod3233=789",
    "C=789\\\\cdot65\\\\bmod3233=2790",
    "M'=2790^{2753}\\\\bmod3233=65",
  ],
  "1.0": [
    "A=3^4\\\\bmod17=81\\\\bmod17=13",
    "B=3^6\\\\bmod17=729\\\\bmod17=15",
  ],
  "1.1": [
    "15^2\\\\bmod17=4,\\\\quad4^2\\\\bmod17=16",
    "13^2\\\\bmod17=16,\\\\quad13^4\\\\bmod17=1",
    "13^6\\\\bmod17=1\\\\cdot16\\\\bmod17=16",
  ],
  "3.1": [
    "\\\\sigma_0(x)=R_7(x)\\\\oplus R_{18}(x)\\\\oplus S_3(x)",
    "\\\\sigma_1(x)=R_{17}(x)\\\\oplus R_{19}(x)\\\\oplus S_{10}(x)",
    "W_t=\\\\sigma_1(W_{t-2})+W_{t-7}+\\\\sigma_0(W_{t-15})+W_{t-16}",
  ],
  "3.2": [
    "\\\\Sigma_0(x)=R_2(x)\\\\oplus R_{13}(x)\\\\oplus R_{22}(x)",
    "\\\\Sigma_1(x)=R_6(x)\\\\oplus R_{11}(x)\\\\oplus R_{25}(x)",
    "T_1=h+\\\\Sigma_1(e)+\\\\mathrm{Ch}(e,f,g)+K_t+W_t",
    "T_2=\\\\Sigma_0(a)+\\\\mathrm{Maj}(a,b,c)",
    "(a,b,c,d,e,f,g,h)\\\\gets(T_1+T_2,a,b,c,d+T_1,e,f,g)",
  ],
  "4.1": ["M_i=(C_i-k)\\\\bmod L", "(M_i+k-k)\\\\bmod L=M_i"],
  "5.1": [
    "M_i=(C_i-k_{i\\\\bmod r})\\\\bmod L",
    "L-L\\\\to11-11=0\\\\to A",
    "X-E\\\\to23-4=19\\\\to T",
    "F-M\\\\to5-12+26=19\\\\to T",
  ],
  "6.0": [
    "x_1\\\\ne x_2:\\\\quad\\\\lambda=\\\\frac{y_2-y_1}{x_2-x_1}",
    "P=Q,\\\\ y_1\\\\ne0:\\\\quad\\\\lambda=\\\\frac{3x_1^2+u}{2y_1}",
    "x_3=\\\\lambda^2-x_1-x_2",
    "y_3=\\\\lambda(x_1-x_3)-y_1",
  ],
  "7.0": [
    "K_i=K_0\\\\oplus\\\\mathrm{ipad}",
    "K_o=K_0\\\\oplus\\\\mathrm{opad}",
    "D=\\\\mathrm{SHA256}(K_i\\\\parallel M)",
    "T=\\\\mathrm{SHA256}(K_o\\\\parallel D)",
  ],
};
export function Example({ code, s }: { code: string; s: string }) {
  const lines = s.slice(1).split("\n");
  if (formulas[code])
    return (
      <div className="workings">
        {formulas[code].map((tex, i) => (
          <Equation key={i} tex={tex} />
        ))}
      </div>
    );
  if (code === "2.0")
    return (
      <div className="matrix">
        {lines.flatMap((line, j) =>
          line.split(" ").map((x, k) => (
            <b key={j + "-" + k} data-col={k}>
              {x}
            </b>
          )),
        )}
      </div>
    );
  if (code === "4.0" || code === "5.0")
    return (
      <>
        {code === "4.0" && (
          <Table
            head={["Правило", "Алфавит"]}
            rows={lines.slice(0, 2).map((x) => x.split(/  +/))}
          />
        )}
        <Table
          head={[
            "Позиция",
            ...Array.from({ length: code === "4.0" ? 5 : 12 }, (_, i) =>
              String(i),
            ),
          ]}
          rows={lines.slice(code === "4.0" ? 2 : 0).map((x) => {
            const [label, ...rest] = x.split(/ +/);
            return [label, ...(rest.length === 1 ? [...rest[0]] : rest)];
          })}
        />
      </>
    );
  if (code === "6.1")
    return (
      <Table
        head={["Кратное", "Координаты"]}
        rows={lines.flatMap((x) => x.split(/  +/).map((y) => y.split(" = ")))}
      />
    );
  if (code === "3.0")
    return (
      <>
        <div className="workings">
          <Equation tex="24+1+423+64=512" />
        </div>
        <Table
          head={["Часть блока", "Байты"]}
          rows={lines.slice(1).map((l) => l.split(": "))}
        />
      </>
    );
  if (code === "3.3") return <pre>{lines[0]}</pre>;
  return (
    <Table
      head={["Данные", "Шестнадцатеричная запись"]}
      rows={lines.map((x) => x.split(/  +| = /))}
    />
  );
}
