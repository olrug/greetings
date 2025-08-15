"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import BirthdayCard from "@/components/BirthdayCard";
import dayjs from "dayjs";
import Header from "@/components/Header";

export default function Home() {
  const [persons, setPersons] = useState([]);

  useEffect(() => {
    api.get("/BirthdayPersons").then(res => setPersons(res.data));
  }, []);

  // Сегодня
  const today = persons.filter(p =>
    dayjs(p.dateOfBirth).isSame(dayjs(), "day")
  );

  // Ближайшие в пределах месяца
  const upcoming = persons
    .filter(p => {
      const birthDate = dayjs(p.dateOfBirth);
      const now = dayjs();
      const thisYear = birthDate.year(now.year());
      return (
        thisYear.isAfter(now, "day") &&
        thisYear.diff(now, "month", true) <= 1
      );
    })
    .sort((a, b) => {
      const aDate = dayjs(a.dateOfBirth).year(dayjs().year());
      const bDate = dayjs(b.dateOfBirth).year(dayjs().year());
      return aDate.diff(bDate);
    });

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="p-6 max-w-4xl mx-auto">
        {/* Сегодня */}
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">🎉 Сегодня</h2>
          {today.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {today.map(p => <BirthdayCard key={p.id} person={p} />)}
            </div>
          ) : (
            <div className="text-gray-500 italic">Сегодня никто не празднует 🎈</div>
          )}
        </section>

        {/* Ближайшие */}
        <section>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">📆 Ближайшие (в течение месяца)</h2>
          {upcoming.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {upcoming.map(p => (
                <div key={p.id} className="relative">
                  {/* Дата поверх карточки */}
                  <div className="absolute top-2 right-2 bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full shadow-sm">
                    {dayjs(p.dateOfBirth).format("DD MMMM")}
                  </div>
                  <BirthdayCard person={p} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500 italic">В ближайший месяц дней рождений нет.</div>
          )}
        </section>
      </main>
    </div>
  );
}
