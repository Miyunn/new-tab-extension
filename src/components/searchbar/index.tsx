import React, { FormEvent, useEffect, useState } from "react";
import GoogleIcon from "../../assets/icons/search-engine/icons8-google.svg";
import BingIcon from "../../assets/icons/search-engine/icons8-bing.svg";
import DuckDuckGoIcon from "../../assets/icons/search-engine/icons8-duckduckgo.svg";
import chromeSearch from "../../assets/icons/search-engine/chrome-svgrepo-com.svg";
import customSearchIcon from "../../assets/icons/search-engine/icons8-web-96.png";
import { resolveFavicon } from "../../utils/faviconResolver";

interface Props {
  searchEngine: string;
  searchBarWidth: number;
  customSearchEngineUrl: string;
}

const ENGINE_ICONS: Record<string, { src: string; alt: string; size: number }> = {
  chromeSearch: { src: chromeSearch, alt: "Browser Default", size: 20 },
  duckduckgo: { src: DuckDuckGoIcon, alt: "DuckDuckGo", size: 25 },
  bing: { src: BingIcon, alt: "Bing", size: 20 },
  custom: { src: customSearchIcon, alt: "Custom", size: 22 },
  google: { src: GoogleIcon, alt: "Google", size: 20 },
};

const EngineIcon: React.FC<{
  searchEngine: string;
  customFaviconUrl?: string | null;
}> = ({ searchEngine, customFaviconUrl }) => {
  const { src, alt, size } = ENGINE_ICONS[searchEngine] ?? ENGINE_ICONS.google;
  const effectiveSrc =
    searchEngine === "custom" && customFaviconUrl ? customFaviconUrl : src;
  return (
    <img
      src={effectiveSrc}
      alt={alt}
      height={size}
      width={size}
      className={searchEngine === "custom" && customFaviconUrl ? "rounded-sm object-contain" : undefined}
      onError={(e) => {
        if (e.currentTarget.src !== src) {
          e.currentTarget.src = src;
        }
      }}
    />
  );
};

const getValidHttpOrigin = (rawUrl: string): string | null => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.origin;
    }
  } catch {
    // Invalid URL
  }
  return null;
};

const buildCustomSearchUrl = (
  rawTemplate: string,
  query: string
): string | null => {
  const template = rawTemplate.trim();
  if (!getValidHttpOrigin(template)) return null;

  const encoded = encodeURIComponent(query);
  if (template.includes("%s")) {
    return template.replace(/%s/g, encoded);
  }
  if (/[=?&]$/.test(template)) {
    return `${template}${encoded}`;
  }

  const parsed = new URL(template);
  const separator = parsed.search ? "&" : "?";
  return `${template}${separator}q=${encoded}`;
};

const SearchBar: React.FC<Props> = ({
  searchEngine,
  searchBarWidth,
  customSearchEngineUrl,
}) => {
  const [customFaviconUrl, setCustomFaviconUrl] = useState<string | null>(null);

  useEffect(() => {
    if (searchEngine !== "custom") {
      setCustomFaviconUrl(null);
      return;
    }

    const origin = getValidHttpOrigin(customSearchEngineUrl);
    if (!origin) {
      setCustomFaviconUrl(null);
      return;
    }

    const cacheKey = `customSearchFavicon:${origin}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      setCustomFaviconUrl(cached);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      resolveFavicon(origin)
        .then((result) => {
          if (cancelled) return;
          setCustomFaviconUrl(result.faviconUrl);
          try {
            localStorage.setItem(cacheKey, result.faviconUrl);
          } catch {
            // Ignore storage quota errors
          }
        })
        .catch(() => {
          if (!cancelled) setCustomFaviconUrl(null);
        });
    }, 450);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchEngine, customSearchEngineUrl]);
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    search();
  };

  const search = () => {
    const searchText = (
      document.getElementById("search") as HTMLInputElement
    )?.value.trim();
    if (!searchText) return;

    if (searchEngine === "chromeSearch" && chrome?.search) {
      chrome.search.query({ text: searchText });
      return;
    }

    let searchUrl: string;
    if (searchEngine === "custom") {
      const customUrl = buildCustomSearchUrl(customSearchEngineUrl, searchText);
      if (!customUrl) return;
      searchUrl = customUrl;
    } else {
      const searchUrls: Record<string, string> = {
        duckduckgo: `https://duckduckgo.com/?q=${encodeURIComponent(searchText)}`,
        bing: `https://www.bing.com/search?q=${encodeURIComponent(searchText)}`,
      };
      searchUrl =
        searchUrls[searchEngine] ||
        `https://www.google.com/search?q=${encodeURIComponent(searchText)}`;
    }

    if (typeof chrome !== "undefined" && chrome?.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const activeTab = tabs[0];
        activeTab?.id
          ? chrome.tabs.update(activeTab.id, { url: searchUrl })
          : chrome.tabs.create({ url: searchUrl });
      });
    } else {
      window.location.href = searchUrl;
    }
  };

  return (
    <form className="flex items-center" onSubmit={handleSubmit}>
      <div className="relative">
        <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
          <EngineIcon
            searchEngine={searchEngine}
            customFaviconUrl={customFaviconUrl}
          />
        </div>
        <input
          type="text"
          id="search"
          className="bg-gray-50 border border-gray-300 text-gray-900 
          text-sm rounded-full focus:ring-blue-500 focus:border-blue-500 block w-full ps-10 pe-10 p-2.5"
          placeholder="Search"
          style={
            searchBarWidth
              ? { width: `${searchBarWidth}px` }
              : { width: "300px" }
          }
          required
        />
        <button
          type="submit"
          className="absolute inset-y-0 end-0 flex items-center pe-3"
        >
          <svg
            className="w-4 h-4 text-gray-500 hover:text-gray-900"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 22 20"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"
            />
          </svg>
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
