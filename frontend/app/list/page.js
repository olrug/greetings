"use client";
import { useEffect, useState, useMemo } from "react";
import { api } from "@/lib/api";
import BirthdayCard from "@/components/BirthdayCard";
import Header from "@/components/Header";
import DeleteModal from "@/components/DeleteModal";
import dayjs from "dayjs";

export default function ListPage() {
  const [persons, setPersons] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name"); // "name" | "date"
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const pageSize = 5;

  useEffect(() => {
    load();
  }, []);

  const load = () => {
    api.get("/BirthdayPersons").then((res) => {
      setPersons(res.data);
    });
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      await api.delete(`/BirthdayPersons/${deleteTarget.id}`);
      setDeleteTarget(null);
      load();
    }
  };

  // Фильтрация по имени
  const filtered = useMemo(() => {
    return persons.filter((p) =>
      p.fullName.toLowerCase().includes(search.toLowerCase())
    );
  }, [persons, search]);

  // Сортировка
  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sortBy === "name") {
        return a.fullName.localeCompare(b.fullName);
      } else if (sortBy === "date") {
        const aDate = dayjs(a.dateOfBirth).set("year", dayjs().year());
        const bDate = dayjs(b.dateOfBirth).set("year", dayjs().year());
        return aDate.diff(bDate);
      }
      return 0;
    });
  }, [filtered, sortBy]);

  // Пагинация
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, currentPage]);

  const totalPages = Math.ceil(sorted.length / pageSize);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="p-6 max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
          📅 Весь список дней рождений
        </h1>

        {/* Панель поиска и сортировки */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1); // сброс при поиске
            }}
            placeholder="Поиск по ФИО"
            className="w-full md:w-1/2 border p-2 rounded"
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border p-2 rounded"
          >
            <option value="name">Сортировка: по имени</option>
            <option value="date">Сортировка: по дате рождения</option>
          </select>
        </div>

        {/* Список */}
        {paginated.length ? (
          <div className="space-y-4">
            {paginated.map((p) => (
              <BirthdayCard
                key={p.id}
                person={p}
                onDelete={() => setDeleteTarget(p)}
                showEditButton={true}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500">Список пуст.</p>
        )}

        {/* Пагинация */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-6 gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 rounded border text-sm ${
                  page === currentPage
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        )}
      </div>
      
      {/* Модалка удаления */}
      <DeleteModal
        isOpen={!!deleteTarget}
        fullName={deleteTarget?.fullName}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
