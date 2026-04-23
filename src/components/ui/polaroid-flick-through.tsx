import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface ImageData {
  src: string;
  fallbackSrc: string; // Added fallback property
  alt: string;
  id: string;
}

interface ScatterPosition {
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

export interface ImageStackProps {
  images?: ImageData[];
  maxRotation?: number;
  scatterRadius?: number;
  seed?: number;
  className?: string;
  onReshuffle?: () => void;
  urlEndpoint: string; 
  autoShuffle?: boolean;
}

interface ImageStackRef {
  reshuffle: () => void;
}

class SeededRandom {
  private seed: number;
  constructor(seed: number) {
    this.seed = seed;
  }
  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.1, 
      staggerChildren: 0.12, 
    },
  },
};

const cardVariants = {
  hidden: (custom: { zIndex: number }) => ({
    x: 0,
    y: 0,
    rotate: 0,
    scale: 0.8,
    zIndex: custom.zIndex,
    opacity: 0
  }),
  visible: (custom: {
    position: ScatterPosition;
    zIndex: number;
    springConfig: any;
  }) => ({
    x: custom.position.x,
    y: custom.position.y,
    rotate: custom.position.rotation,
    scale: custom.position.scale,
    zIndex: custom.zIndex,
    opacity: 1,
    transition: { ...custom.springConfig, opacity: { duration: 0.4 } },
  }),
};

export const ImageStack = React.forwardRef<ImageStackRef, ImageStackProps>(
  (
    {
      images = [],
      maxRotation = 25, 
      scatterRadius = 60, 
      seed = 12345,
      className = "",
      onReshuffle,
      urlEndpoint, 
      autoShuffle = true,
    },
    ref
  ) => {
    const [isVisible, setIsVisible] = React.useState(false);
    const [imagesLoaded, setImagesLoaded] = React.useState(false);
    const [scatterPositions, setScatterPositions] = React.useState<ScatterPosition[]>([]);
    const [currentSeed, setCurrentSeed] = React.useState(seed);
    const [displayOrder, setDisplayOrder] = React.useState<number[]>(images.map((_, i) => i));
    const [imageErrors, setImageErrors] = React.useState<Record<string, boolean>>({}); // Tracks fallback state

    const containerRef = React.useRef<HTMLDivElement>(null);
    const prefersReducedMotion = useReducedMotion();

    const generateScatterPositions = React.useCallback(
      (seedValue: number) => {
        const rng = new SeededRandom(seedValue);
        return images.map(() => ({
          x: rng.range(-scatterRadius, scatterRadius), 
          y: rng.range(-scatterRadius, scatterRadius),
          rotation: rng.range(-maxRotation, maxRotation),
          scale: rng.range(0.98, 1.05),
        }));
      },
      [images, scatterRadius, maxRotation]
    );

    React.useEffect(() => {
      const preloadImages = async () => {
        const loadPromises = images.map((image) => {
          return new Promise<string>((resolve, reject) => {
            const img = new window.Image();
            img.onload = () => resolve(image.id);
            img.onerror = () => reject(new Error(`Failed to load ${image.id}`));
            img.src = `${urlEndpoint}${image.src}?tr=w-800,h-1000,cm-pad,bg-FFFFFF,q-80`;
          });
        });
        try {
          await Promise.all(loadPromises);
          setImagesLoaded(true);
        } catch (error) {
          // If preload fails, we set loaded to true anyway so the UI can render and trigger the local fallbacks
          setImagesLoaded(true); 
        }
      };
      if (images.length > 0 && urlEndpoint) preloadImages();
    }, [images, urlEndpoint]);

    const reshuffle = React.useCallback(() => {
      const newSeed = Math.floor(Math.random() * 1000000);
      setCurrentSeed(newSeed);
      setDisplayOrder(prev => [...prev].sort(() => Math.random() - 0.5));
      setIsVisible(false);
      setTimeout(() => setIsVisible(true), 50);
      onReshuffle?.();
    }, [onReshuffle]);

    React.useEffect(() => {
      if (!autoShuffle || !imagesLoaded) return;
      const interval = setInterval(() => {
        reshuffle();
      }, 5000);
      return () => clearInterval(interval);
    }, [autoShuffle, imagesLoaded, reshuffle]);

    React.useEffect(() => {
      setScatterPositions(generateScatterPositions(currentSeed));
    }, [currentSeed, generateScatterPositions]);

    React.useEffect(() => {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && imagesLoaded) setIsVisible(true);
      }, { threshold: 0.2 });
      if (containerRef.current) observer.observe(containerRef.current);
      return () => observer.disconnect();
    }, [imagesLoaded]);

    React.useImperativeHandle(ref, () => ({ reshuffle }), [reshuffle]);

    const handleImageError = (id: string) => {
      setImageErrors((prev) => ({ ...prev, [id]: true }));
    };

    const springConfig = prefersReducedMotion
      ? { type: "tween", duration: 0.4 }
      : { type: "spring", stiffness: 100, damping: 15 };

    return (
      <div className={`relative w-full h-[500px] md:h-[600px] flex items-center justify-center overflow-visible ${className}`}>
        <motion.div
          ref={containerRef}
          className="relative w-full h-full cursor-pointer" 
          style={{ perspective: "1200px" }}
          variants={containerVariants}
          initial="hidden"
          whileInView={isVisible ? "visible" : "hidden"}
          viewport={{ once: false, amount: 0.2 }}
          onClick={reshuffle} 
        >
          {displayOrder.map((originalIndex, stackIndex) => {
            const image = images[originalIndex];
            const position = scatterPositions[originalIndex];
            if (!position) return null;

            return (
              <motion.div
                key={`${image.id}-${currentSeed}`}
                className="absolute shadow-2xl transition-shadow hover:shadow-[0_40px_80px_rgba(0,0,0,0.45)]"
                variants={cardVariants}
                custom={{
                  position: position,
                  zIndex: images.length - stackIndex,
                  springConfig: springConfig,
                }}
                style={{
                  left: "50%",
                  top: "50%",
                  marginLeft: "-144px", 
                  marginTop: "-200px", 
                }}
              >
                <div className="bg-white p-3 md:p-5 shadow-2xl border border-gray-100 rounded-lg flex flex-col items-center pointer-events-none">
                  <img
                    src={
                      imageErrors[image.id] 
                        ? image.fallbackSrc 
                        : `${urlEndpoint}${image.src}?tr=w-800,h-1000,cm-pad,bg-FFFFFF,q-80`
                    } 
                    onError={() => handleImageError(image.id)}
                    alt={image.alt}
                    className="w-64 h-80 md:w-72 md:h-96 object-contain rounded-md bg-gray-50"
                    loading="lazy"
                  />
                  <div className="mt-3 md:mt-4 text-[10px] md:text-xs tracking-[0.2em] uppercase text-gray-500 text-center font-black">
                    {image.alt}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    );
  }
);

ImageStack.displayName = "ImageStack";