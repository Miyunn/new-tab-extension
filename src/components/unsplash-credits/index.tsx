interface Props {
  imageLink: string;
  artist: string;
  artistLink: string;
  profilePic: string;
  type: string;
}

export default function UnsplashCredits({
  artist,
  artistLink,
  profilePic,
  imageLink,
  type,
}: Props) {
  const capitalizeFirstLetter = (text: string) => {
    return text.charAt(0).toUpperCase() + text.slice(1);
  };

  const createUTMUrl = (baseUrl: string, params: Record<string, string>) => {
    try {
      const url = new URL(baseUrl);
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
      return url.toString();
    } catch {
      return "https://unsplash.com/";
    }
  };

  const utmParams = {
    utm_source: "NewTab",
    utm_medium: "referral",
  };

  const utmImageLink = createUTMUrl(imageLink, utmParams);
  const utmArtistLink = createUTMUrl(artistLink, utmParams);

  return (
    <div className="m-4 flex items-center text-white max-w-xs">
      <div className="avatar flex-shrink-0 mr-3">
        <div className="w-7 h-7 rounded-full overflow-hidden border-2 border-gray-200">
          <img
            src={profilePic}
            alt={`Profile of ${artist}`}
            className="object-cover w-full h-full"
          />
        </div>
      </div>
      <div className="info">
        <div className="text-xs">
          <a
            href={utmImageLink}
            className="text-white no-underline hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {capitalizeFirstLetter(type)}{" "}
          </a>
          by{" "}
          <a
            href={utmArtistLink}
            className="text-white no-underline hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {artist}
          </a>
        </div>
        <div className="text-xs text-gray-300 space-x-1 flex items-center">
          on&nbsp;
          <a
            href="https://unsplash.com/"
            className="no-underline hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Unsplash
          </a>
        </div>
      </div>
    </div>
  );
}
