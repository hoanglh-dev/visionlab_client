import Image from 'next/image';
import Link from 'next/link';

interface ImageLogoProps {
  width?: number;
  height?: number;
}

const ImageLogo = ({ width = 50, height = 50 }: ImageLogoProps) => {
  return (
    <Link href="/" className="flex items-center">
      <Image
        src="/next.svg" // You can replace this with your actual logo
        alt="Logo"
        width={width}
        height={height}
        className="h-10 w-auto"
        priority
      />
      <span className="ml-2 text-xl font-bold text-gray-800">SNU CV Lab</span>
    </Link>
  );
};

export default ImageLogo; 