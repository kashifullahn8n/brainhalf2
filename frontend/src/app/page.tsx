import Landing from "@/views/Landing";

export default function HomePage() {
  return (
    <div className="relative z-10 flex flex-col flex-1">
      <main className="w-full flex flex-col flex-1 min-h-[calc(100vh-4rem)] relative mx-auto overflow-x-hidden">
        <Landing />
      </main>
    </div>
  );
}
