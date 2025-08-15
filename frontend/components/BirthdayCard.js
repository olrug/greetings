import dayjs from "dayjs";
import Link from "next/link";

export default function BirthdayCard({ person, onDelete, showEditButton }) {
  const isToday = dayjs(person.dateOfBirth).isSame(dayjs(), "day");

  return (
    <div
      className={`p-4 border rounded-xl shadow-sm flex items-center gap-4 transition-all hover:shadow-md ${
        isToday ? "bg-green-100 border-green-300" : "bg-white"
      }`}
    >
      {/* Аватарка */}
      <div className="w-16 h-16 flex-shrink-0">
        {person.imageUrl ? (
          <img
            src={person.imageUrl}
            alt={person.fullName}
            className="w-16 h-16 object-cover rounded-full border"
          />
        ) : (
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-xl">
            👤
          </div>
        )}
      </div>

      {/* Основная информация */}
      <div className="flex-1">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          {person.fullName}
          {isToday && <span className="text-xl">🎉</span>}
        </h2>
        <p className="text-gray-600">
          {dayjs(person.dateOfBirth).format("DD.MM.YYYY")}
        </p>
        {person.relation && (
          <p className="text-sm text-gray-500 italic">{person.relation}</p>
        )}
      </div>

      {/* Кнопки */}
      <div className="flex flex-col items-end gap-2">
        {onDelete && (
          <button
            onClick={() => onDelete(person.id)}
            className="text-red-500 hover:text-red-600 hover:underline text-sm font-medium"
          >
            Удалить
          </button>
        )}
        {showEditButton && (
          <Link
            href={`/edit/${person.id}`}
            className="text-blue-500 hover:underline text-sm font-medium"
          >
            Редактировать
          </Link>
        )}
      </div>
    </div>
  );
}
