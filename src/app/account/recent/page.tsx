import { SavedBooks } from "@/components/account/saved-books";

export default function AccountRecent() {
  return (
    <div>
      <h1 className="mb-6 text-[32px]">Yaqinda koʻrilganlar</h1>
      <SavedBooks kind="recent" />
    </div>
  );
}
