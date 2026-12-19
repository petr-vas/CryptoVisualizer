import type { T, Id } from "./catalog";
import { useEffect, useState } from "react";
import type { Player } from "./engine/player";
const actors: Record<string, string> = {
  rsa: "BBBBBBEA AAEBB".replaceAll(" ", ""),
  dh: "EABABAEABE",
  aes: "AAAEB",
  caesar: "AAAEB",
  vigenere: "AAAEB",
  sha: "AAAEB",
  hmac: "AAAEB",
  ecc: "AABEAB",
};
const words: Record<string, string[]> = {
  rsa: [
    "Беру два разных простых числа. Их буду знать только я.",
    "Перемножу числа. Модуль нужен для обоих ключей.",
    "Теперь узнаю, сколько чисел взаимно просты с модулем.",
    "Выбираю число, у которого нет общих делителей с φ, кроме единицы.",
    "Ищу число, которое в паре с e даст остаток 1.",
    "Один ключ раздам, второй оставлю себе.",
    "Вижу открытый ключ Боба. Закрытого здесь нет.",
    "Запишу сообщение числами.",
    "Зашифрую их открытым ключом Боба.",
    "Отправляю только зашифрованные данные.",
    "Я скопировал шифротекст. А где само сообщение?",
    "Прочту сообщение своим закрытым ключом.",
    "Готово! Я получил исходное сообщение.",
  ],
  dh: [
    "Вижу основание и модуль. Их знают все.",
    "Выбираю своё число и никому не показываю.",
    "Мой показатель тоже останется у меня.",
    "Вместо секрета передам результат вычисления.",
    "Посчитаю своё открытое значение.",
    "Обменяемся открытыми числами.",
    "Я перехватил оба числа, но сами секреты никто не отправлял.",
    "Я вычислила общий секрет. Передавать его Бобу не нужно.",
    "У меня получилось то же самое число!",
    "Я видел обмен, но общий секрет так и не появился в канале.",
  ],
};

export default function Speech({
  player,
  t,
  role,
}: {
  player: Player;
  t: T;
  role: string;
}) {
  const { step, index } = player;
  const id = step.id.split("-")[0] as Id;
  const speaker = actors[id][index];
  if (player.finished || speaker !== role) return null;
  return (
    <div className="utterance" role="status">
      <span>{t(words[id]?.[index] || step.description, step.description)}</span>
    </div>
  );
}
