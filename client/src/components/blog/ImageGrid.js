"use client";

export default function ImageGrid({ images, onImageClick }) {
    if (!images || images.length === 0) return null;
    const imgClass =
        "w-full h-full object-cover cursor-pointer hover:brightness-90 transition-all duration-300";
    const containerClass = "w-full overflow-hidden bg-black";

    if (images.length === 1)
        return (
            <div className={`${containerClass} max-h-[500px] border-y border-slate-800`}>
                <img src={images[0]} className={imgClass} onClick={() => onImageClick(0)} />
            </div>
        );

    if (images.length === 2)
        return (
            <div className={`${containerClass} grid grid-cols-2 gap-0.5 h-[300px]`}>
                {images.map((img, i) => (
                    <img key={i} src={img} className={imgClass} onClick={() => onImageClick(i)} />
                ))}
            </div>
        );

    if (images.length === 3)
        return (
            <div className={`${containerClass} grid grid-cols-2 gap-0.5 h-[300px]`}>
                <img
                    src={images[0]}
                    className={`${imgClass} row-span-2`}
                    onClick={() => onImageClick(0)}
                />
                <div className="flex flex-col gap-0.5 h-full">
                    <img src={images[1]} className={imgClass} onClick={() => onImageClick(1)} />
                    <img src={images[2]} className={imgClass} onClick={() => onImageClick(2)} />
                </div>
            </div>
        );

    return (
        <div className={`${containerClass} grid grid-cols-2 gap-0.5 h-[360px]`}>
            {images.slice(0, 3).map((img, i) => (
                <img
                    key={i}
                    src={img}
                    className={`${imgClass} h-[180px]`}
                    onClick={() => onImageClick(i)}
                />
            ))}
            <div
                className="relative w-full h-[180px] cursor-pointer group"
                onClick={() => onImageClick(3)}
            >
                <img src={images[3]} className={imgClass} />
                {images.length > 4 && (
                    <div className="absolute inset-0 bg-black/50 group-hover:bg-black/40 flex items-center justify-center text-3xl font-bold text-white transition-colors">
                        +{images.length - 4}
                    </div>
                )}
            </div>
        </div>
    );
}
