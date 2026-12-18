import { useEffect, useState } from 'react';
import { Instagram } from 'lucide-react';
import { INSTAGRAM_PROFILE_URL } from '../data/products';
import { RoundLogo } from './RoundLogo';

const SUPABASE_URL = 'https://lmrqvkfquwkdzzczwohu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_CqNbaVri11CTWShtmTGKig_V5IwtGsG';

export function Header() {
  const [liveLogoUrl, setLiveLogoUrl] = useState<string | null>(null);
  const [liveBrandName, setLiveBrandName] = useState<string>('ROUND');
  const [liveIgUrl, setLiveIgUrl] = useState<string>(INSTAGRAM_PROFILE_URL);

  useEffect(() => {
    let isMounted = true;

    async function fetchSiteSettings() {
      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/site_settings?select=logo_url,brand_name,instagram_handle&id=eq.1`,
          {
            headers: {
              apikey: SUPABASE_ANON_KEY,
              Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            },
          }
        );

        if (!res.ok) return;
        const rows = await res.json();
        if (!isMounted || !Array.isArray(rows) || rows.length === 0) return;

        const settings = rows[0];
        if (settings.logo_url) setLiveLogoUrl(settings.logo_url);
        if (settings.brand_name) setLiveBrandName(settings.brand_name);
        if (settings.instagram_handle) {
          const handle = String(settings.instagram_handle).replace(/^@/, '').trim();
          if (handle) setLiveIgUrl(`https://www.instagram.com/${handle}/`);
        }
      } catch (err) {
        console.error('Could not load site settings:', err);
      }
    }

    fetchSiteSettings();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div className="mx-auto max-w-[1200px] pointer-events-auto">
        <div className="liquid-glass rounded-full px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-6 sm:gap-8">
          <a
            href="#collection"
            aria-label={`${liveBrandName} Home`}
            className="flex items-center whitespace-nowrap shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E61919]"
          >
            {liveLogoUrl ? (
              <img
                src={liveLogoUrl}
                alt={liveBrandName}
                className="h-[24px] sm:h-[28px] w-auto object-contain"
              />
            ) : (
              <RoundLogo className="h-[22px] sm:h-[25px]" />
            )}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#111113]/70"
          >
            <a
              href="#collection"
              className="whitespace-nowrap shrink-0 hover:text-[#111113] transition-colors py-1"
            >
              Catalog
            </a>
            <a
              href="#craft"
              className="whitespace-nowrap shrink-0 hover:text-[#111113] transition-colors py-1"
            >
              Craft &amp; Fit
            </a>
          </nav>

          <a
            href={liveIgUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${liveBrandName} Instagram profile in a new tab`}
            className="inline-flex items-center justify-center gap-2 h-10 sm:h-11 px-4 rounded-full liquid-glass-control text-[#111113] hover:text-[#E61919] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E61919]"
          >
            <Instagram className="w-[17px] h-[17px] stroke-[1.9]" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold">Instagram</span>
          </a>
        </div>
      </div>
    </header>
  );
}
