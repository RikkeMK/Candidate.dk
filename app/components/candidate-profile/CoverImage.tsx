interface CoverImageProps {
  src: string;
  alt?: string;
}

export default function CoverImage({ src, alt }: CoverImageProps) {
  return (
    <div className="w-full h-64 md:h-80 lg:h-96 overflow-hidden">
      <img
        src={src}
        alt={alt || "Cover Image"}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
