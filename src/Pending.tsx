import { Hammer, ArrowRight } from "lucide-react";
import type { T } from "./catalog";
export default function Pending({ practice, t }: { practice: boolean; t: T }) {
  return (
    <main className="pending">
      <div className="gate" aria-hidden />
      <div className="sector">
        {practice
          ? t("Практическая лаборатория", "Practice lab")
          : t("Лаборатория атак", "Attack lab")}
      </div>
      <h1>
        {t("Доступ пока", "Access currently")}{" "}
        <span>{t("закрыт", "closed")}</span>
      </h1>
      <p>
        {practice
          ? t(
              "Алиса и Боб готовят задачи для самостоятельной работы.",
              "Alice and Bob are preparing exercises for you.",
            )
          : t(
              "Большой брат готовит новые способы перехвата данных.",
              "Big Brother is preparing new ways to intercept data.",
            )}
      </p>
      <h2>
        <Hammer size={17} />
        {t("В разработке", "In development")}
      </h2>
      <a href="#">
        {t("К каталогу алгоритмов", "Back to algorithms")}{" "}
        <ArrowRight size={20} />
      </a>
      <div className="terminal">
        <div>● ● ●</div>
        <p>›　{t("Инициализация лаборатории…", "Initializing lab…")}</p>
        <p>
          ›　{t("Ожидание запуска", "Waiting for launch")} <i />
        </p>
      </div>
    </main>
  );
}
