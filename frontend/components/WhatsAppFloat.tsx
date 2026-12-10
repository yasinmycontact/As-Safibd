import { MessageCircle } from "lucide-react";

export function WhatsAppFloat() {
  const url =
    "https://wa.me/8801614485883?text=" +
    encodeURIComponent(
      "আসসালামু আলাইকুম। AS-SAFI-এর ক্যাপ সম্পর্কে জানতে চাই।"
    );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-20 right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 md:bottom-6 md:right-6"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
