import Link from "next/link";

export default function Header() {
  return (
    <header className="p-4 bg-blue-50 shadow mb-6">
      <div className="max-w-3xl mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-700">🎉 Поздравлятор</h1>
        <nav className="flex gap-4">
          <Link href="/" className="text-blue-600 hover:underline">Главная</Link>
          <Link href="/list" className="text-blue-600 hover:underline">Список</Link>
          <Link href="/add" className="text-blue-600 hover:underline">Добавить</Link>
        </nav>
      </div>
    </header>
  );
}
