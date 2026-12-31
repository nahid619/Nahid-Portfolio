import Image from "next/image";

/** Pictures from Cloudinary get the right size. Any other address, and every SVG, is shown as it is. */
export default function Pic({ src, alt = "", ...rest }) {
  const plain = !src.startsWith("https://res.cloudinary.com/") || /\.svg($|\?)/i.test(src);
  return <Image src={src} alt={alt} unoptimized={plain} {...rest} />;
}
