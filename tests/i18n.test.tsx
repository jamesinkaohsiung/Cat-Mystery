// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { GameI18nProvider } from "../app/i18n/I18nProvider";
import i18n from "../app/i18n";
import { en } from "../app/i18n/locales/en";
import { ja } from "../app/i18n/locales/ja";
import { zhTW } from "../app/i18n/locales/zh-TW";
import { SettingsScreen } from "../app/components/screens/SettingsScreen";
import { HomeScreen } from "../app/components/screens/HomeScreen";
import { createDefaultSave, SAVE_KEY } from "../app/services/storageService";
import type { GameSettings } from "../app/types/game";

afterEach(async()=>{cleanup();localStorage.clear();await i18n.changeLanguage("en")});

function Harness(){
  const [settings,setSettings]=useState<GameSettings>(createDefaultSave().settings);
  const save={...createDefaultSave(),settings};
  const change=(next:GameSettings)=>{setSettings(next);localStorage.setItem(SAVE_KEY,JSON.stringify({...save,settings:next}))};
  return <><SettingsScreen settings={settings} onChange={change}/><HomeScreen save={save} onContinue={()=>{}} onNewGame={()=>{}} onCases={()=>{}} onCollection={()=>{}} onSettings={()=>{}} onCredits={()=>{}}/></>;
}

describe("i18n",()=>{
  it("keeps every locale key in sync",()=>{
    const expected=Object.keys(en).sort();
    expect(Object.keys(zhTW).sort()).toEqual(expected);
    expect(Object.keys(ja).sort()).toEqual(expected);
  });
  it("updates the entire React UI immediately from English to Traditional Chinese to Japanese",async()=>{
    render(<GameI18nProvider><Harness/></GameI18nProvider>);
    expect(screen.getByText("Make the parlor yours")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Language"),{target:{value:"zh-TW"}});
    await screen.findByText("打造你的偵探館");
    expect(screen.getByText("新遊戲")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("語言"),{target:{value:"ja"}});
    await screen.findByText("探偵館をあなた好みに");
    expect(screen.getByText("ニューゲーム")).toBeTruthy();
    await waitFor(()=>expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).settings.language).toBe("ja"));
  });
});
