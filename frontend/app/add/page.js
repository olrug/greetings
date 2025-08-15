"use client";
import { useForm } from "react-hook-form";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import dayjs from "dayjs";

export default function AddPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const router = useRouter();

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append("FullName", data.FullName);
    formData.append("DateOfBirth", data.DateOfBirth);
    formData.append("Relation", data.Relation);
    if (data.Image?.[0]) formData.append("Image", data.Image[0]);

    await api.post("/BirthdayPersons", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });

    router.push("/list");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="p-6 max-w-xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
          Добавить день рождения
        </h1>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5 bg-white p-6 rounded-lg shadow-md"
        >
          {/* ФИО */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ФИО <span className="text-red-500">*</span>
            </label>
            <input
              {...register("FullName", {
                required: "Укажите ФИО",
                pattern: {
                  value: /^[А-Яа-яЁёA-Za-z]+(?:\s+[А-Яа-яЁёA-Za-z]+)+$/,
                  message: "Введите имя и фамилию (через пробел)"
                }
              })}
              placeholder="Иван Иванов"
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.FullName && (
              <p className="text-sm text-red-600 mt-1">{errors.FullName.message}</p>
            )}
          </div>

          {/* Дата рождения */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Дата рождения <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              {...register("DateOfBirth", {
                required: "Укажите дату рождения",
                validate: value =>
                  dayjs(value).isAfter(dayjs())
                    ? "Дата рождения не может быть в будущем"
                    : true,
              })}
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.DateOfBirth && (
              <p className="text-sm text-red-600 mt-1">{errors.DateOfBirth.message}</p>
            )}
          </div>

          {/* Отношение */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Отношение
            </label>
            <input
              {...register("Relation")}
              placeholder="Друг, коллега, брат..."
              className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Фото */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Фото
            </label>
            <input
              type="file"
              {...register("Image")}
              className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100"
            />
          </div>

          {/* Кнопка */}
          <button
            type="submit"
            className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors text-lg font-medium"
          >
            Сохранить
          </button>
        </form>
      </div>
    </div>
  );
}
