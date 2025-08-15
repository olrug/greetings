"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter, useParams } from "next/navigation";
import { api } from "@/lib/api";
import Header from "@/components/Header";
import dayjs from "dayjs";

export default function EditPage() {
  const { id } = useParams();
  const router = useRouter();
  const { register, handleSubmit, reset } = useForm();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/BirthdayPersons/${id}`).then(res => {
      const data = res.data;
      
      const defaultValues = {
        FullName: data.fullName,
        DateOfBirth: dayjs(data.dateOfBirth).format("YYYY-MM-DD"),
        Relation: data.relation || "",
      };
      reset(defaultValues);
      setLoading(false);
    });
  }, [id, reset]);

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append("FullName", data.FullName);
    formData.append("DateOfBirth", data.DateOfBirth);
    formData.append("Relation", data.Relation);
    if (data.Image?.[0]) formData.append("Image", data.Image[0]);

    await api.put(`/BirthdayPersons/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });

    router.push("/list");
  };

  if (loading) return <div className="p-6 text-center">Загрузка...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="p-6 max-w-xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
          ✏️ Редактировать
        </h1>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 bg-white p-6 rounded-lg shadow-md">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ФИО <span className="text-red-500">*</span>
            </label>
            <input
              {...register("FullName")}
              className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Дата рождения <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              {...register("DateOfBirth")}
              className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Отношение
            </label>
            <input
              {...register("Relation")}
              className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Новое фото (если нужно)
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

          <button
            type="submit"
            className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors text-lg font-medium"
          >
            Сохранить изменения
          </button>
        </form>
      </div>
    </div>
  );
}
