interface CoverImageProps {
  src: string;
  alt?: string;
}

export default function CoverImage({ src, alt }: CoverImageProps) {
  return (
    <div className="h-44 w-full overflow-hidden">
      <img
        src={src}
        alt={alt || "Cover Image"}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
