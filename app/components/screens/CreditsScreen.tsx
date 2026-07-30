"use client";
import { Heart, PawPrint, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
export function CreditsScreen(){const {t}=useTranslation();return <main className="screen narrow-screen"><div className="credits-card"><div className="credits-logo"><PawPrint/></div><h1>{t("brand.name")}</h1><p>{t("credits.description")}</p><div className="credit-note"><ShieldCheck/><span><b>{t("credits.originalTitle")}</b><small>{t("credits.originalText")}</small></span></div><div className="credit-note"><Heart/><span><b>{t("credits.careTitle")}</b><small>{t("credits.careText")}</small></span></div><small className="copyright">{t("credits.copyright")}</small></div></main>}
