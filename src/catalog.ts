export type T = (ru: string, en: string) => string;
export type Id = ReturnType<typeof catalog>[number][0];
export function catalog(t: T) {
  const symmetric = t("Симметричное шифрование", "Symmetric encryption"),
    classic = t("Классический шифр", "Classical cipher"),
    asymmetric = t("Асимметричное шифрование", "Asymmetric encryption");
  return [
    [
      "rsa",
      "RSA",
      asymmetric,
      t(
        "Шифрование и расшифрование с помощью пары ключей.",
        "Encrypt and decrypt a message using a pair of keys.",
      ),
      "#ab82ff",
      2,
    ],
    [
      "dh",
      t("Диффи — Хеллман", "Diffie–Hellman"),
      t("Обмен ключами", "Key exchange"),
      t(
        "Создание общего секрета через открытый канал связи.",
        "Agree on a shared secret over a public channel.",
      ),
      "#45c7ff",
      2,
    ],
    [
      "aes",
      "AES",
      symmetric,
      t(
        "Блочное шифрование данных с одним секретным ключом.",
        "Encrypt blocks of data with one secret key.",
      ),
      "#39dfb3",
      3,
    ],
    [
      "sha",
      "SHA-256",
      t("Хеширование", "Hash function"),
      t(
        "Преобразование данных в хеш фиксированной длины.",
        "Map data to a fixed-length hash.",
      ),
      "#ffb355",
      2,
    ],
    [
      "caesar",
      t("Шифр Цезаря", "Caesar cipher"),
      classic,
      t(
        "Сдвиг каждой буквы на заданное число позиций.",
        "Shift each letter by a fixed offset.",
      ),
      "#f77cbc",
      1,
    ],
    [
      "vigenere",
      t("Шифр Виженера", "Vigenère cipher"),
      classic,
      t(
        "Шифрование текста с помощью ключевого слова.",
        "Encrypt text with a repeating keyword.",
      ),
      "#879aff",
      1,
    ],
    [
      "ecc",
      "ECC",
      asymmetric,
      t(
        "Операции с точками эллиптической кривой.",
        "Explore operations on elliptic curve points.",
      ),
      "#3ddbdd",
      3,
    ],
    [
      "hmac",
      "HMAC",
      t("Аутентификация", "Authentication"),
      t(
        "Проверка подлинности сообщения с помощью ключа и хеш-функции.",
        "Verify messages with a key and a hash function.",
      ),
      "#f98272",
      2,
    ],
  ] as const;
}
export type Item = ReturnType<typeof catalog>[number];
export const available = (id: string): id is Id =>
  catalog((x) => x).some((item) => item[0] === id);
