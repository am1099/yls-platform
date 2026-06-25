export type CinematicGalleryItem = {
    id: string | number;
    title: string;
    caption?: string;
    imageUrl?: string;
};

export type CinematicGalleryProps = {
    items: CinematicGalleryItem[];
    className?: string;
};
