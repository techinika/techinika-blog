"use client";

import { useState, useRef, useEffect } from "react";
import { Globe, ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", flag: "🇬🇧" },
  { code: "rw", name: "Kinyarwanda", nativeName: "Kinyarwanda", flag: "🇷🇼" },
  { code: "zh-CN", name: "Chinese", nativeName: "中文", flag: "🇨🇳" },
  { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", flag: "🇰🇪" },
];

function initGoogleTranslate() {
  return new Promise<void>((resolve) => {
    if (window.google?.translate) {
      resolve();
      return;
    }

    window.googleTranslateElementInit = () => {
      resolve();
    };

    const script = document.createElement("script");
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  });
}

export function GoogleTranslate() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState("en");
  const [isTranslating, setIsTranslating] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const container = document.getElementById("google-translate-container");
    if (!container) {
      const div = document.createElement("div");
      div.id = "google-translate-container";
      div.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(1px,1px,1px,1px);";
      document.body.appendChild(div);
    }

    initGoogleTranslate().then(() => {
      if (window.google?.translate && !document.querySelector(".goog-te-gadget")) {
        try {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: "en",
              includedLanguages: "en,rw,zh-CN,fr,sw",
              layout: window.google.translate.TranslateElement.InlineLayout.HORIZONTAL,
              autoDisplay: false,
            },
            "google-translate-container"
          );
        } catch (e) {
          console.log("Translate init skipped");
        }
      }
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const select = document.querySelector(".goog-te-combo") as HTMLSelectElement;
      if (select) {
        const val = select.value;
        if (val && val !== currentLang) {
          setCurrentLang(val);
        }
      }
    }, 500);
    return () => clearInterval(interval);
  }, [currentLang]);

  const changeLanguage = async (langCode: string) => {
    setIsTranslating(true);
    setIsOpen(false);

    const attemptTranslate = (attempts: number): void => {
      const select = document.querySelector(".goog-te-combo") as HTMLSelectElement;
      
      if (select) {
        select.value = langCode;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        setCurrentLang(langCode);
        setIsTranslating(false);
        return;
      }

      if (attempts < 20) {
        setTimeout(() => attemptTranslate(attempts + 1), 100);
      } else {
        setIsTranslating(false);
      }
    };

    setTimeout(() => attemptTranslate(0), 300);
  };

  const resetTranslation = () => {
    changeLanguage("en");
  };

  const currentLanguage = LANGUAGES.find(l => l.code === currentLang) || LANGUAGES[0];

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          disabled={isTranslating}
          className="flex items-center gap-1.5 h-8 px-2 text-gray-700 hover:text-primary hover:bg-gray-100"
        >
          {isTranslating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Globe className="h-4 w-4" />
          )}
          <span className="hidden lg:inline text-xs">{currentLanguage.flag} {currentLanguage.nativeName}</span>
          <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </Button>

        {isOpen && (
          <div className="absolute right-0 mt-1 w-56 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
            <div className="px-3 py-2 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Translate To</p>
            </div>
            
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => changeLanguage(lang.code)}
                className={`w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 ${
                  currentLang === lang.code ? "bg-blue-50 text-primary font-medium" : "text-gray-700"
                }`}
              >
                <span className="text-lg">{lang.flag}</span>
                <div className="flex flex-col text-left">
                  <span>{lang.nativeName}</span>
                  <span className="text-xs text-gray-400">{lang.name}</span>
                </div>
              </button>
            ))}
            
            {currentLang !== "en" && (
              <div className="border-t border-gray-100 mt-1 pt-1">
                <button
                  onClick={resetTranslation}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  Show Original (English)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <div id="google-translate-container" style={{ position: 'absolute', left: '-9999px', top: '-9999px' }} />
    </>
  );
}