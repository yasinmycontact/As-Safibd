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
      className="fixed bottom-16 right-3 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white opacity-90 shadow-lg transition hover:scale-105 hover:opacity-100 md:bottom-6 md:right-6 md:h-12 md:w-12"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
