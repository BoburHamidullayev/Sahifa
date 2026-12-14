import { SavedBooks } from "@/components/account/saved-books";

export default function AccountWishlist() {
  return (
    <div>
      <h1 className="mb-6 text-[32px]">Sevimlilar</h1>
      <SavedBooks kind="wishlist" />
    </div>
  );
}
